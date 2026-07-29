import { type SidecarDatabase } from "../infrastructure/sidecar/database";
import type { EmbeddingModel } from "../infrastructure/sidecar/schema";
export interface LibraryStats {
    /** Number of albums with an embedding for the model. */
    albums: number;
    /**
     * How much the album embeddings agree on a direction: 1 = every album
     * sounds the same, 0 = spread so evenly that no average sound exists.
     * See {@link centroidNorm} for the geometry.
     */
    centroidNorm: number;
}
/**
 * Statistics over every album embedding stored for one model — a summary of
 * how the library is shaped in embedding space.
 *
 * Loads the vectors once and computes all metrics from that single pass, so
 * adding a metric later is a new field on {@link LibraryStats}, not another
 * trip through the table.
 *
 * Throws when the model has no album embeddings yet — there is no such
 * thing as the shape of an empty library.
 */
export declare function libraryStats(db: SidecarDatabase, model: EmbeddingModel): Promise<LibraryStats>;
