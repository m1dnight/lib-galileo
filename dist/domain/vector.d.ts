/**
 * Read a vector back out of the raw float32 bytes it was persisted as.
 *
 * The sidecar stores embeddings as blobs of the vector's underlying bytes
 * (4 bytes per float). Constructing a Float32Array over `buffer.buffer`
 * directly would reinterpret each *byte* as an element — and can throw when
 * the Buffer sits at an unaligned offset inside Node's shared allocation
 * pool — so copy the exact byte range and view that instead.
 */
export declare function fromBuffer(buffer: Buffer): Float32Array;
/**
 * The persistence counterpart of {@link fromBuffer}: the vector's raw float32
 * bytes, ready to store as a blob. Copies, so later mutations of the vector
 * don't leak into what gets written.
 */
export declare function toBuffer(vector: Float32Array): Buffer;
/** Scale a vector to unit length. Throws if it is (nearly) zero, since the
 * zero vector has no direction — dividing by its norm would yield NaNs that
 * silently poison every downstream mean and cosine.
 *
 * A centroid is a weighted sum of directions, so its raw length is
 * arbitrary. Rescaling to length 1 keeps every score a pure cosine and
 * every mixing proportion exactly what the weights say.
 *
 * To rescale a vector of arbitrary length to exactly length 1 we do the
 * following.
 *
 * √(m1² + ... + mn²) = norm
 *
 * and then divide each entry by the norm, resulting in a vector of length
 * 1.
 *
 */
export declare function normalize(vector: Float32Array): Float32Array;
/**
 * Cosine similarity between two vectors: the cosine of the angle between
 * them, ignoring their lengths. 1 = same direction (very similar), 0 =
 * unrelated, -1 = opposite. This is the standard way to compare
 * embeddings, and later the basis for "find tracks similar to this one".
 *
 * Cosine similarity, very briefly put, measures the angle between two vectors.
 * A vector is an arrow with a direction.
 *
 * y
 * ^
 * |
 * |               > B
 * |             /
 * |           /
 * |         /
 * |       +---------------> A
 * |
 * +------------------------------------> x
 *
 * For these two 2D vectors, with components A = (A1, A2) and B = (B1, B2),
 * the cosine similarity is computed as follows:
 *  - Take their dot product:
 *    A * B = (A1 * B1) + (A2 * B2)
 *
 *  - Take their length
 *    |A| = √(A1² + A2²)
 *    |B| = √(B1² + B2²)
 *
 *  - The cosine similarity then becomes
 *    (A * B) / (|A| × |B|)
 *
 * Doing this for more dimensions extrapolates trivially from the formula above.
 */
export declare function cosineSimilarity(a: Float32Array, b: Float32Array): number;
/**
 * Element-wise average of equal-length vectors — one vector out.
 *
 * This function takes as input the list of embeddings (512 floats) and computes
 * their average, representing the average embedding of the entire song.
 * */
export declare function mean(vectors: readonly Float32Array[]): Float32Array;
/**
 * How much a set of unit vectors agrees on a direction: the norm of their
 * mean, from 1 (all identical) down to 0 (spread so evenly that everything
 * cancels). Over a library of album embeddings this is a one-number answer
 * to "how samey is this collection".
 *
 * The inputs all have length 1, but their *mean* does not: averaging arrows
 * that point in different directions makes their components cancel, and the
 * more they disagree, the shorter the result.
 *
 * Three albums that all sound alike — the tiny sideways leans cancel, the
 * shared "up" survives:
 *
 *      A   B   C
 *       \  |  /                    |
 *        \ | /       mean →        |    length ≈ 0.99
 *         \|/                      |
 *          •                       •
 *
 * Three albums that sound nothing alike — every pull is answered by an
 * opposite pull, nothing survives:
 *
 *          B
 *          |
 *          •         mean →        •    length = 0.0
 *         / \
 *        C   A
 *
 * The link to {@link cosineSimilarity}: expanding ‖mean‖² gives the average
 * of every vector dotted with every vector, and for unit vectors each dot
 * product *is* a cosine similarity. So the squared centroid norm equals the
 * average pairwise similarity of the whole set (up to the self-pairs, a
 * vanishing correction for large sets) — the O(n) fold of the O(n²)
 * pairwise table. At n = 2 it collapses to plain cosine: ‖mean‖² = (1 +
 * cos θ) / 2.
 *
 * Only meaningful for unit vectors; longer inputs would smuggle magnitude
 * into a measurement that is supposed to be purely about direction.
 */
export declare function centroidNorm(vectors: readonly Float32Array[]): number;
/**
 * The k vectors most similar to a query, as indices into the candidate
 * list with their cosine similarity, best first. Knows nothing about what
 * the vectors mean — pairing the indices back to albums (and deciding
 * whether the query itself is among the candidates) is the caller's job.
 *
 * Brute force on purpose: one cosine per candidate, then a sort. At
 * library scale (thousands of vectors) that is milliseconds, and not
 * worth an index structure.
 */
export declare function nearestNeighbors(query: Float32Array, vectors: readonly Float32Array[], k: number): {
    index: number;
    similarity: number;
}[];
/**
 * Index of the medoid: the vector most similar to all the others, measured
 * by summed cosine similarity.
 *
 * Where the mean blends every vector into a point that may lie in empty
 * space, the medoid is an actual member of the set — for an album, a real
 * track that best represents it, rather than a synthetic average that no
 * song sounds like.
 */
export declare function medoidIndex(vectors: readonly Float32Array[]): number;
