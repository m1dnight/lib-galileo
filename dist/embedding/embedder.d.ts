import type { SamplePicker } from "../domain/chunks";
import type { Encoder } from "../encoder/encoder";
export interface Embedder {
    embed(file_path: string): Promise<Float32Array>;
}
/**
 * Per-chunk inference — the only part of an embedder that is specific to
 * one model: preprocess a chunk of audio, run the model, return its
 * embedding for that chunk.
 */
export type EmbedChunk = (chunk: Float32Array) => Promise<Float32Array>;
/**
 * The pipeline every embedder shares: decode the song into chunks, pick a
 * few representative ones, embed each with the model-specific `embedChunk`,
 * and average them into one embedding for the song.
 *
 * The result is always unit length. That is the library's invariant: every
 * embedding that leaves an Embedder can be compared with a plain dot
 * product, and averaging stored embeddings later (centroids, playlists)
 * weighs every song equally.
 */
export declare function chunkedEmbedder(encoder: Encoder, samplePicker: SamplePicker, embedChunk: EmbedChunk): Embedder;
/**
 * Guard the encoder/model seam: a model fed audio at the wrong sample rate
 * produces silently wrong embeddings, so fail at construction instead.
 */
export declare function ensureSampleRate(encoder: Encoder, required: number, modelName: string): void;
