import { rocchioScorer, type TasteScorer, type TasteScorerFactory } from "../domain/taste";
import type { Picker } from "./picker";
import {
  listAlbumsWithEmbedding,
  type AlbumWithEmbedding,
  type SidecarDatabase,
} from "../infrastructure/sidecar/database";
import type { Album, EmbeddingModel } from "../infrastructure/sidecar/schema";

export interface SimilarAlbum {
  album: Album;
  /**
   * The scorer's verdict, higher = better match. For the Rocchio scorer
   * this is a cosine similarity — and only comparable within one model's
   * results: each model has its own background similarity level (see
   * libraryStats' centroidNorm), so a 0.9 under one model can mean less
   * than a 0.7 under another.
   */
  similarity: number;
}

export interface RankByOptions {
  /** beetsIds to leave out of the results (rated albums, ...). */
  exclude?: readonly number[];
  /** Ranks everything by default — cut only when you will not re-select. */
  limit?: number;
}

/**
 * Rank albums by a taste scorer, best first.
 *
 * Pure: takes the already-loaded albums, so a caller that needed the list
 * for other reasons (building the scorer, say) pays no second query.
 */
export function rankBy(
  albums: readonly AlbumWithEmbedding[],
  score: TasteScorer,
  { exclude = [], limit = Infinity }: RankByOptions = {},
): SimilarAlbum[] {
  const excluded = new Set(exclude);
  return albums
    .filter((album) => !excluded.has(album.beetsId))
    .map(({ embedding, ...album }) => ({
      album,
      similarity: score(embedding),
    }))
    .toSorted((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

export interface RecommendAlbumsOptions {
  /** Albums (beetsIds) the taste vector is pulled toward. At least one. */
  liked: readonly number[];
  /** Albums (beetsIds) the taste vector is pushed away from. */
  disliked?: readonly number[];
  /** Played albums (beetsIds), made available to the picker as context. */
  played?: readonly number[];
  /** Skipped albums (beetsIds), made available to the picker as context. */
  skipped?: readonly number[];
  /**
   * How loudly a dislike vetoes, 0 (ignored) to 1 (as loud as a like).
   * Passed to the scorer; see preferenceVector for why the default is 0.5.
   */
  gamma?: number;
  /**
   * The recommendation algorithm, as the factory that turns rated
   * embeddings into a scorer. Defaults to rocchioScorer; pass another
   * factory to compare algorithms over the identical pipeline.
   */
  scorer?: TasteScorerFactory;
  /**
   * A selection rule applied to the full ranked list before the limit
   * cut — reorder or filter by metadata the sound does not carry (see
   * Picker; artistNovelty is the first one). Default: keep the ranking
   * as scored.
   */
  picker?: Picker;
  limit?: number;
}

/**
 * Albums closest to a taste — the likes' centroid pushed away from the
 * dislikes (see preferenceVector) — best first, under one model.
 *
 * "Similar to album X" is the one-like special case:
 * recommendAlbums(db, model, { liked: [X] }).
 *
 * Every rated album is excluded from the results: recommending something
 * the caller already told us they like is technically correct and
 * completely useless. A rated album without an embedding for the model
 * throws, so a typo in an id fails loudly instead of silently weakening
 * the taste.
 */
export async function recommendAlbums(
  db: SidecarDatabase,
  model: EmbeddingModel,
  {
    liked,
    disliked = [],
    played = [],
    skipped = [],
    gamma,
    scorer = rocchioScorer,
    picker,
    limit = 10,
  }: RecommendAlbumsOptions,
): Promise<SimilarAlbum[]> {
  // Fetch all the albums and their embeddings from the database.
  const albums = await listAlbumsWithEmbedding(db, model);

  // Resolve the rated beetsIds to their albums.
  const albumFor = (beetsId: number) => {
    const album = albums.find((candidate) => candidate.beetsId === beetsId);
    if (!album) {
      throw new Error(`recommendAlbums: rated album ${beetsId} has no ${model} embedding`);
    }
    return album;
  };
  const likedAlbums = liked.map(albumFor);
  const dislikedAlbums = disliked.map(albumFor);
  const playedAlbums = played.map(albumFor);
  const skippedAlbums = skipped.map(albumFor);

  // Build the scorer from the liked and disliked embeddings.
  const score = scorer(
    likedAlbums.map((album) => album.embedding),
    dislikedAlbums.map((album) => album.embedding),
    gamma,
  );

  // Rank every unrated album by how well it scores against the taste,
  // let the picker apply its selection rules to the full ranking, and
  // only then cut to the requested size.
  const ranked = rankBy(albums, score, { exclude: [...liked, ...disliked] });
  const picked = picker
    ? picker(ranked, {
        liked: likedAlbums,
        disliked: dislikedAlbums,
        played: playedAlbums,
        skipped: skippedAlbums,
      })
    : ranked;
  return picked.slice(0, limit);
}
