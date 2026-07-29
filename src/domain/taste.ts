import { cosineSimilarity, mean, normalize } from "./vector";

/**
 * Scores one candidate embedding against a taste; higher = better match.
 *
 * This is the seam between ranking and recommendation algorithms: the
 * ranking side sorts candidates by whatever a scorer returns, and each
 * algorithm is a factory that closes over the rated vectors and returns
 * one of these. Swapping algorithms swaps only the scorer — the loading,
 * exclusion, and sorting around it stay identical, so two algorithms can
 * be compared knowing the score is the only variable.
 */
export type TasteScorer = (candidate: Float32Array) => number;

/**
 * Builds a {@link TasteScorer} from rated embeddings: the shape every
 * recommendation algorithm shares, so callers can choose one by passing
 * the factory itself ({@link rocchioScorer} is the default one).
 */
export type TasteScorerFactory = (
  liked: readonly Float32Array[],
  disliked: readonly Float32Array[],
  gamma?: number,
) => TasteScorer;

/**
 * A taste, condensed into one unit vector: pulled toward the liked
 * vectors, pushed away from the disliked ones (Rocchio's relevance
 * feedback formula: normalize(mean(liked) − gamma · mean(disliked))).
 *
 *      likes            mean(likes)
 *       \ | /                |
 *        \|/                 |          taste: shifted away
 *         •        →         •    →       ↗
 *                           /
 *                  γ·mean(dislikes) pulls the tip
 *                  away from the dislike direction
 *
 * By the same linearity as centroidNorm, ranking unit candidates against
 * this vector rewards average similarity to the likes and penalizes
 * average similarity to the dislikes in a single dot product.
 *
 * gamma is how loudly a dislike vetoes: 1 weighs both sides equally, 0
 * ignores dislikes. The default of 0.5 follows the IR tradition —
 * dislikes are noisier signals (an album can be disliked for reasons its
 * embedding does not capture), so they push with half the weight.
 *
 * Throws when there are no likes (no direction to point in) and when the
 * dislikes cancel the likes exactly (the taste would be the zero vector,
 * which points nowhere).
 */
export function preferenceVector(
  liked: readonly Float32Array[],
  disliked: readonly Float32Array[] = [],
  gamma = 0.5,
): Float32Array {
  if (liked.length === 0) {
    throw new Error("preferenceVector needs at least one liked vector");
  }

  const taste = mean(liked);
  if (disliked.length > 0) {
    const avoid = mean(disliked);
    if (avoid.length !== taste.length) {
      throw new Error(
        `preferenceVector needs equal-length vectors (liked ${taste.length}, disliked ${avoid.length})`,
      );
    }
    for (let i = 0; i < taste.length; i++) {
      taste[i] -= gamma * avoid[i];
    }
  }
  return normalize(taste);
}

/**
 * The Rocchio scorer: similarity to a single taste vector, the likes'
 * centroid pushed away from the dislikes' centroid (see preferenceVector).
 *
 * Known weakness: a long, varied dislike list self-cancels — the mean of
 * many dislikes converges on the library's common direction, which
 * penalizes every candidate about equally and reorders nothing. Dislikes
 * work best few and focused here; {@link nearestDislikeScorer} is the
 * alternative built for exactly that failure.
 */
export function rocchioScorer(
  liked: readonly Float32Array[],
  disliked: readonly Float32Array[] = [],
  gamma?: number,
): TasteScorer {
  const taste = preferenceVector(liked, disliked, gamma);
  return (candidate) => cosineSimilarity(taste, candidate);
}

/**
 * Scores by attraction to the likes minus repulsion from the single
 * nearest dislike:
 *
 *   score(c) = cos(c, mean(liked)) − gamma · max over d in disliked of cos(c, d)
 *              ────────┬─────────           ────────────┬────────────
 *                  attraction                   repulsion (the penalty)
 *
 * Every candidate gets both numbers — there is no filtering step — and
 * the penalty is continuous, proportional to how much the candidate
 * resembles the disliked album it most resembles: sitting at 0.9 to some
 * dislike costs gamma · 0.9, while a candidate whose closest dislike is
 * 0.3 away loses only gamma · 0.3. So a slightly worse match for the
 * likes can outrank a better one that lives next to a dislike:
 *
 *   candidate                        attraction   nearest dislike   score (γ = 0.5)
 *   A: great fit, ≈ a disliked album    0.80          0.90          0.80 − 0.45 = 0.35
 *   B: worse fit, near no dislike       0.70          0.30          0.70 − 0.15 = 0.55  ← wins
 *
 * Why max instead of Rocchio's mean: max is the anti-cancellation
 * operator. Averaging fifty varied dislikes blends them into the
 * library's common direction and penalizes everything equally; taking
 * the max treats each dislike as its own exclusion zone, so adding a
 * dislike adds a zone instead of diluting the others. The flip side:
 * only the worst offender counts — mild resemblance to ten dislikes
 * costs no more than the same resemblance to one. If that ever proves
 * too forgiving, the softening knob is a mean over the top-k nearest
 * dislikes, not a return to the full mean.
 *
 * Practicalities: the score is no longer a cosine (range ±(1 + gamma)),
 * only its ordering matters; gamma is not numerically interchangeable
 * with rocchioScorer's (repulsion is a max, which runs high in anisotropic
 * embedding spaces, so the same gamma bites harder here — retune when
 * comparing); and cost scales with the dislike list — one cosine per
 * dislike per candidate — where Rocchio pre-folds it into a constant.
 *
 * Contract matches rocchioScorer: throws without likes (nothing to be
 * attracted to), and with no dislikes both scorers degrade to the same
 * plain similarity-to-likes, so the two are identical until dislikes
 * enter — which is what makes comparing them meaningful.
 */
export function nearestDislikeScorer(
  liked: readonly Float32Array[],
  disliked: readonly Float32Array[] = [],
  gamma = 0.5,
): TasteScorer {
  const taste = preferenceVector(liked);
  return (candidate) => {
    const attraction = cosineSimilarity(taste, candidate);
    if (disliked.length === 0) {
      return attraction;
    }
    const repulsion = Math.max(...disliked.map((dislike) => cosineSimilarity(candidate, dislike)));
    return attraction - gamma * repulsion;
  };
}
