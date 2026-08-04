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
export declare function composePickers(...pickers: Picker[]): Picker;
/**
 * A bonus system for albums that are from artists that are not in the liked
 * list yet. This means that new artists will surface much faster.
 */
export declare function artistNovelty(bonus: number): Picker;
/**
 * A bonus for artists that occur least in the listening history. Played and
 * skipped albums both count as exposure; unseen artists receive the full
 * bonus, while increasingly common artists receive a diminishing one.
 */
export declare function artistRarity(bonus: number): Picker;
/**
 * A bonus for albums that occur least in the liked albums.
 */
export declare function genreNovelty(bonus: number): Picker;
