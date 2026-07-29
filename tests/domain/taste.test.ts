import { describe, expect, it } from "vitest";
import { nearestDislikeScorer, preferenceVector, rocchioScorer } from "../../src/domain/taste";
import { cosineSimilarity } from "../../src/domain/vector";

const right = new Float32Array([1, 0]);
const up = new Float32Array([0, 1]);

describe("preferenceVector", () => {
  it("is the normalized mean when there are only likes", () => {
    const taste = preferenceVector([right, up]);
    expect(taste[0]).toBeCloseTo(Math.SQRT1_2);
    expect(taste[1]).toBeCloseTo(Math.SQRT1_2);
  });

  it("pushes the taste away from dislikes", () => {
    const withoutDislikes = preferenceVector([right]);
    const withDislikes = preferenceVector([right], [up]);
    // Still mostly "right", but now leaning away from "up".
    expect(cosineSimilarity(withDislikes, up)).toBeLessThan(cosineSimilarity(withoutDislikes, up));
    expect(withDislikes[1]).toBeLessThan(0);
  });

  it("ignores dislikes at gamma 0", () => {
    expect(preferenceVector([right], [up], 0)).toEqual(preferenceVector([right]));
  });

  it("throws without likes", () => {
    expect(() => preferenceVector([], [up])).toThrow("at least one liked vector");
  });

  it("throws when dislikes cancel the likes exactly", () => {
    expect(() => preferenceVector([right], [right], 1)).toThrow("zero vectors");
  });

  it("throws on mismatched dimensions", () => {
    expect(() => preferenceVector([right], [new Float32Array([1, 0, 0])])).toThrow("equal-length");
  });
});

describe("rocchioScorer", () => {
  it("scores candidates near the likes above ones near the dislikes", () => {
    const score = rocchioScorer([right], [up], 1);
    expect(score(right)).toBeGreaterThan(score(up));
    expect(score(up)).toBeLessThan(0);
  });

  it("is similarity to the preference vector", () => {
    const score = rocchioScorer([right, up]);
    const taste = preferenceVector([right, up]);
    expect(score(right)).toBeCloseTo(cosineSimilarity(taste, right));
  });
});

describe("nearestDislikeScorer", () => {
  it("degrades to the same likes-only ranking as rocchio without dislikes", () => {
    const nearest = nearestDislikeScorer([right, up]);
    const rocchio = rocchioScorer([right, up]);
    const candidate = new Float32Array([1, 1]);
    expect(nearest(candidate)).toBeCloseTo(rocchio(candidate));
  });

  it("lets a worse match for the likes outrank a better one that sits next to a dislike", () => {
    const likes = [new Float32Array([1, 0, 0])];
    const dislike = new Float32Array([0.5, 0.866, 0]);
    // A matches the likes better than B, but closely resembles the dislike.
    const a = new Float32Array([0.866, 0.5, 0]);
    const b = new Float32Array([0.766, 0, 0.643]);
    expect(cosineSimilarity(likes[0], a)).toBeGreaterThan(cosineSimilarity(likes[0], b));

    const score = nearestDislikeScorer(likes, [dislike]);
    expect(score(b)).toBeGreaterThan(score(a));
  });

  it("counts only the worst offender: a farther dislike changes nothing", () => {
    const near = new Float32Array([0.9, 0.436]);
    const far = new Float32Array([-1, 0]);
    const candidate = new Float32Array([1, 0.1]);

    const oneZone = nearestDislikeScorer([right], [near]);
    const twoZones = nearestDislikeScorer([right], [near, far]);
    expect(twoZones(candidate)).toBeCloseTo(oneZone(candidate));
  });

  it("penalizes where rocchio's averaged dislikes cancel to nothing", () => {
    const down = new Float32Array([0, -1]);
    const nearUp = new Float32Array([1, 1]);

    // up and down average to zero: rocchio's dislikes have no effect at all.
    expect(rocchioScorer([right], [up, down], 1)(nearUp)).toBeCloseTo(rocchioScorer([right])(nearUp));
    // The nearest-dislike penalty survives: nearUp sits in up's exclusion zone.
    const score = nearestDislikeScorer([right], [up, down], 1);
    expect(score(nearUp)).toBeLessThan(nearestDislikeScorer([right])(nearUp));
  });

  it("throws without likes", () => {
    expect(() => nearestDislikeScorer([], [up])).toThrow("at least one liked vector");
  });
});
