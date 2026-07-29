import { describe, expect, it } from "vitest";
import { centroidNorm, medoidIndex, nearestNeighbors } from "../../src/domain/vector";

describe("medoidIndex", () => {
  it("picks the vector most similar to all the others", () => {
    // b sits between a and c, so it is the most central of the three.
    const a = new Float32Array([1, 0]);
    const b = new Float32Array([1, 1]);
    const c = new Float32Array([0, 1]);

    expect(medoidIndex([a, b, c])).toBe(1);
  });

  it("returns the only vector when there is just one", () => {
    expect(medoidIndex([new Float32Array([3, 4])])).toBe(0);
  });

  it("throws on an empty set", () => {
    expect(() => medoidIndex([])).toThrow("at least one vector");
  });
});

describe("nearestNeighbors", () => {
  const query = new Float32Array([1, 0]);
  const close = new Float32Array([1, 0.1]);
  const orthogonal = new Float32Array([0, 1]);
  const opposite = new Float32Array([-1, 0]);

  it("ranks candidates by similarity, best first", () => {
    const result = nearestNeighbors(query, [opposite, close, orthogonal], 3);
    expect(result.map((neighbor) => neighbor.index)).toEqual([1, 2, 0]);
    expect(result[0].similarity).toBeCloseTo(0.995, 2);
    expect(result[2].similarity).toBeCloseTo(-1);
  });

  it("returns at most k neighbors", () => {
    expect(nearestNeighbors(query, [opposite, close, orthogonal], 2)).toHaveLength(2);
  });

  it("returns everything when k exceeds the candidate count", () => {
    expect(nearestNeighbors(query, [close], 10)).toHaveLength(1);
  });

  it("returns nothing for an empty candidate list", () => {
    expect(nearestNeighbors(query, [], 5)).toEqual([]);
  });
});

describe("centroidNorm", () => {
  const unit = (angleDegrees: number) => {
    const radians = (angleDegrees * Math.PI) / 180;
    return new Float32Array([Math.cos(radians), Math.sin(radians)]);
  };

  it("is 1 when every vector points the same way", () => {
    expect(centroidNorm([unit(90), unit(90), unit(90)])).toBeCloseTo(1);
  });

  it("is high for vectors that mostly agree", () => {
    expect(centroidNorm([unit(80), unit(90), unit(100)])).toBeCloseTo(0.99, 2);
  });

  it("is 0 when the directions cancel completely", () => {
    expect(centroidNorm([unit(90), unit(210), unit(330)])).toBeCloseTo(0);
  });

  it("collapses to cosine at n = 2: norm² = (1 + cos θ) / 2", () => {
    // 90° apart → cos = 0 → norm = √(1/2)
    expect(centroidNorm([unit(0), unit(90)])).toBeCloseTo(Math.SQRT1_2);
  });

  it("throws on an empty set", () => {
    expect(() => centroidNorm([])).toThrow("at least one vector");
  });
});
