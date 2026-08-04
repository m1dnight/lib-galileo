import type { Album } from "../infrastructure/sidecar/schema";
import type { SimilarAlbum } from "./recommend-albums";

/**
 * What a picker may know beyond the ranked list itself. The picker should know
 * which albums you already liked, disliked, played, and skipped.
 */
export interface PickContext {
  /** The liked albums, resolved to their metadata. */
  liked: Album[];
  /** The disliked albums, resolved to their metadata. */
  disliked: Album[];
  /** The played albums, resolved to their metadata. */
  played: Album[];
  /** The skipped albums, resolved to their metadata. */
  skipped: Album[];
}

/**
 * A selection rule over a ranked recommendation list: metadata-aware
 * reordering or filtering, applied after the taste scorer has had its
 * say. The second stage of the classic recommender pipeline — score by
 * sound, then select by facts the sound does not carry.
 *
 * Invariant for composability: an entry's similarity is the pipeline's
 * current verdict on it, not a fossil of the original scorer. A picker
 * that boosts must therefore write the boost into the similarity it
 * returns — otherwise the next picker in a chain re-sorts from the old
 * values and the boost silently evaporates.
 */
export type Picker = (ranked: readonly SimilarAlbum[], context: PickContext) => SimilarAlbum[];

/**
 * One picker out of many: applies them left to right, each seeing the
 * previous one's output (list and updated similarities), all sharing the
 * same context. Order is policy — a bonus before a filter influences
 * what the filter keeps, a filter first is a hard constraint no bonus
 * can bend. With no pickers this is the identity.
 */
export function composePickers(...pickers: Picker[]): Picker {
  return (ranked: readonly SimilarAlbum[], context: PickContext): SimilarAlbum[] =>
    pickers.reduce<SimilarAlbum[]>((list, picker) => picker(list, context), [...ranked]);
}

/**
 * A bonus system for albums that are from artists that are not in the liked
 * list yet. This means that new artists will surface much faster.
 */
export function artistNovelty(bonus: number): Picker {
  return (ranked: readonly SimilarAlbum[], { liked }: PickContext): SimilarAlbum[] => {
    const knownArtists = new Set(liked.map((album) => album.artist.toLowerCase()));

    const boosted = ({ album, similarity }: SimilarAlbum) => {
      const isKnownArtist = knownArtists.has(album.artist.toLowerCase());
      return similarity + (isKnownArtist ? 0 : bonus);
    };

    return ranked
      .map((entry) => ({ ...entry, similarity: boosted(entry) }))
      .toSorted((a, b) => b.similarity - a.similarity);
  };
}

/**
 * A bonus for artists that occur least in the listening history. Played and
 * skipped albums both count as exposure; unseen artists receive the full
 * bonus, while increasingly common artists receive a diminishing one.
 */
export function artistRarity(bonus: number): Picker {
  return (ranked: readonly SimilarAlbum[], { played, skipped }: PickContext): SimilarAlbum[] => {
    const counts = new Map<string, number>();

    for (const album of [...played, ...skipped]) {
      const artist = album.artist.toLowerCase();
      counts.set(artist, (counts.get(artist) ?? 0) + 1);
    }

    const boosted = ({ album, similarity }: SimilarAlbum) => {
      const occurrences = counts.get(album.artist.toLowerCase()) ?? 0;
      const boost = 1 / (1 + Math.log1p(occurrences));
      return similarity + boost * bonus;
    };

    return ranked
      .map((entry) => ({ ...entry, similarity: boosted(entry) }))
      .toSorted((a, b) => b.similarity - a.similarity);
  };
}

/**
 * A bonus for albums that occur least in the liked albums.
 */
export function genreNovelty(bonus: number): Picker {
  return (ranked: readonly SimilarAlbum[], { liked }: PickContext): SimilarAlbum[] => {
    // Count genre occurrences.
    const groups = Map.groupBy(liked, (album) => album.genre); // Map<string, Album[]>
    const counts = new Map([...groups].map(([genre, albums]) => [genre, albums.length]));

    const boosted = ({ album, similarity }: SimilarAlbum) => {
      const boost = 1 / (1 + Math.log1p(counts.get(album.genre) ?? 0));
      return similarity + boost * bonus;
    };

    return ranked
      .map((entry) => ({ ...entry, similarity: boosted(entry) }))
      .toSorted((a, b) => b.similarity - a.similarity);
  };
}
