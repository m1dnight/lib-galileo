import {
  listAlbumsWithSongTitles,
  type AlbumWithSongTitles,
  type SidecarDatabase,
} from "../infrastructure/sidecar/database";
import type { Album } from "../infrastructure/sidecar/schema";

/**
 * Whether every word occurs somewhere in the album's text — artist, album
 * title, or any song title. Words are independent: "pink dogs" matches an
 * album whose artist contains "pink" and one of whose songs contains
 * "dogs". Expects the words already lowercased.
 */
function matchesEveryWord(album: AlbumWithSongTitles, words: readonly string[]): boolean {
  const haystack = [album.artist, album.title, ...album.songTitles].map((field) => field.toLowerCase());
  return words.every((word) => haystack.some((field) => field.includes(word)));
}

/**
 * Albums matching a free-text query, sorted by artist then title.
 *
 * The query is split on whitespace and every word must occur somewhere in
 * the album's artist, title, or song titles (case-insensitive substring) —
 * each word independently, so a query can mix an artist fragment with a
 * song fragment. An empty query matches nothing rather than everything:
 * "show the whole library" is a browse, not a search.
 */
export async function searchAlbums(db: SidecarDatabase, query: string): Promise<Album[]> {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const albums = await listAlbumsWithSongTitles(db);
  return albums
    .filter((album) => matchesEveryWord(album, words))
    .map(({ songTitles, ...album }) => album)
    .toSorted((a, b) => a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title));
}
