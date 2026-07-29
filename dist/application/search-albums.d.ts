import { type SidecarDatabase } from "../infrastructure/sidecar/database";
import type { Album } from "../infrastructure/sidecar/schema";
/**
 * Albums matching a free-text query, sorted by artist then title.
 *
 * The query is split on whitespace and every word must occur somewhere in
 * the album's artist, title, or song titles (case-insensitive substring) —
 * each word independently, so a query can mix an artist fragment with a
 * song fragment. An empty query matches nothing rather than everything:
 * "show the whole library" is a browse, not a search.
 */
export declare function searchAlbums(db: SidecarDatabase, query: string): Promise<Album[]>;
