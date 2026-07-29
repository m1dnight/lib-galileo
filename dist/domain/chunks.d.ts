/**
 * Strategy used by an embedder to select which encoded chunks to analyze.
 */
export type SamplePicker = (subSamples: readonly Float32Array[]) => readonly Float32Array[];
/** Picks out samples from the song to not analyze the entire song.
 *
 * Currently the samples are at 20, 50, and 80% of the song. On short songs
 * those positions can land on the same chunk; duplicates are dropped so no
 * chunk is embedded twice.
 */
export declare function pickSamples(subSamples: readonly Float32Array[]): readonly Float32Array[];
