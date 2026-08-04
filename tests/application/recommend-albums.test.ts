import { describe, expect, it } from "vitest";
import { artistNovelty, type PickContext, type Picker } from "../../src/application/picker";
import { rankBy, recommendAlbums } from "../../src/application/recommend-albums";
import { rocchioScorer, type TasteScorerFactory } from "../../src/domain/taste";
import { cosineSimilarity } from "../../src/domain/vector";
import {
  addAlbum,
  addAlbumEmbedding,
  migrate,
  openDatabase,
  type AlbumWithEmbedding,
  SidecarDatabase,
} from "../../src/infrastructure/sidecar/database";

const vector = (...values: number[]) => new Float32Array(values);

describe("rankBy", () => {
  const album = (beetsId: number, title: string, ...values: number[]): AlbumWithEmbedding => ({
    id: beetsId,
    beetsId,
    artist: "artist",
    title,
    artPath: null,
    embedding: new Float32Array(values),
  });

  // Rock along [1, 0]: a soundalike, something unrelated, and its opposite.
  const albums = [
    album(1, "Rock", 1, 0),
    album(2, "Also Rock", 1, 0.1),
    album(3, "Jazz", 0, 1),
    album(4, "Anti-Rock", -1, 0),
  ];
  // The simplest scorer: cosine similarity to a fixed rock vector.
  const rock = new Float32Array([1, 0]);
  const rockness = (candidate: Float32Array) => cosineSimilarity(rock, candidate);

  it("ranks albums by the scorer, best first", () => {
    const result = rankBy(albums, rockness, { limit: 10 });
    expect(result.map(({ album }) => album.title)).toEqual(["Rock", "Also Rock", "Jazz", "Anti-Rock"]);
    expect(result[0].similarity).toBeCloseTo(1);
    expect(result[3].similarity).toBeCloseTo(-1);
  });

  it("strips the embedding from the returned albums", () => {
    const [best] = rankBy(albums, rockness, { limit: 1 });
    expect(best.album).not.toHaveProperty("embedding");
    expect(best.album.title).toBe("Rock");
  });

  it("leaves excluded beetsIds out of the results", () => {
    const result = rankBy(albums, rockness, { exclude: [1, 4] });
    expect(result.map(({ album }) => album.beetsId)).toEqual([2, 3]);
  });

  it("returns at most limit albums", () => {
    expect(rankBy(albums, rockness, { limit: 2 })).toHaveLength(2);
  });
});

/**
 * Rock along [1, 0], jazz along [0, 1]. The listener likes rock (1),
 * dislikes jazz (2); candidates are a rock album (3), a jazz album (4),
 * and something in between (5).
 */
async function ratedSidecar(): Promise<SidecarDatabase> {
  const db = openDatabase(":memory:");
  await migrate(db);

  const albums = [
    { beetsId: 1, artist: "Liked", title: "Rock", embedding: vector(1, 0) },
    { beetsId: 2, artist: "Disliked", title: "Jazz", embedding: vector(0, 1) },
    { beetsId: 3, artist: "Candidate", title: "More Rock", embedding: vector(1, 0.1) },
    { beetsId: 4, artist: "Candidate", title: "More Jazz", embedding: vector(0.1, 1) },
    { beetsId: 5, artist: "Candidate", title: "Fusion", embedding: vector(1, 1) },
  ];
  for (const { embedding, ...album } of albums) {
    await addAlbum(db, album);
    await addAlbumEmbedding(db, { beetsId: album.beetsId, model: "clap", embedding });
  }
  return db;
}

describe("recommendAlbums", () => {
  it("ranks candidates toward the likes and away from the dislikes", async () => {
    const db = await ratedSidecar();

    const result = await recommendAlbums(db, "clap", { liked: [1], disliked: [2] });
    expect(result.map(({ album }) => album.title)).toEqual(["More Rock", "Fusion", "More Jazz"]);
  });

  it("never recommends a rated album", async () => {
    const db = await ratedSidecar();

    const result = await recommendAlbums(db, "clap", { liked: [1], disliked: [2], limit: 10 });
    const ids = result.map(({ album }) => album.beetsId);
    expect(ids).not.toContain(1);
    expect(ids).not.toContain(2);
  });

  it("a loud enough dislike reorders the middle ground", async () => {
    const db = await ratedSidecar();

    // Fusion is halfway between rock and jazz. With dislikes ignored it
    // outranks More Jazz on rock-similarity alone; that must survive a
    // gamma-1 veto too, but the gap to More Rock should widen.
    const lenient = await recommendAlbums(db, "clap", { liked: [1], disliked: [2], gamma: 0 });
    const strict = await recommendAlbums(db, "clap", { liked: [1], disliked: [2], gamma: 1 });
    const fusionScore = (results: typeof lenient) => results.find(({ album }) => album.title === "Fusion")!.similarity;
    expect(fusionScore(strict)).toBeLessThan(fusionScore(lenient));
  });

  it("applies the picker to the full ranking before the limit cut", async () => {
    const db = await ratedSidecar();
    // A second album by the liked artist — sonically the best match of all.
    await addAlbum(db, { beetsId: 6, artist: "Liked", title: "Rock II" });
    await addAlbumEmbedding(db, { beetsId: 6, model: "clap", embedding: vector(1, 0.05) });

    const plain = await recommendAlbums(db, "clap", { liked: [1], disliked: [2] });
    expect(plain[0].album.title).toBe("Rock II");

    const discovering = await recommendAlbums(db, "clap", {
      liked: [1],
      disliked: [2],
      picker: artistNovelty(0.1),
      limit: 1,
    });
    // The new-artist album overtakes the known artist's better match —
    // and limit 1 proves the picker ran before the cut, not after.
    expect(discovering).toHaveLength(1);
    expect(discovering[0].album.title).toBe("More Rock");
  });

  it("passes played and skipped albums to the picker without changing the recommendations", async () => {
    const db = await ratedSidecar();
    let receivedContext: PickContext | undefined;
    const picker: Picker = (ranked, context) => {
      receivedContext = context;
      return [...ranked];
    };

    const result = await recommendAlbums(db, "clap", {
      liked: [1],
      disliked: [2],
      played: [3],
      skipped: [4],
      picker,
    });

    expect(receivedContext?.played.map(({ beetsId }) => beetsId)).toEqual([3]);
    expect(receivedContext?.skipped.map(({ beetsId }) => beetsId)).toEqual([4]);
    expect(result.map(({ album }) => album.beetsId)).toEqual([3, 5, 4]);
  });

  it("ranks with a caller-supplied scorer instead of the default", async () => {
    const db = await ratedSidecar();

    // A scorer that inverts Rocchio: the worst match wins. If this comes
    // back reversed, the option really did replace the algorithm.
    const contrarian: TasteScorerFactory = (liked, disliked, gamma) => {
      const score = rocchioScorer(liked, disliked, gamma);
      return (candidate) => -score(candidate);
    };

    const result = await recommendAlbums(db, "clap", { liked: [1], disliked: [2], scorer: contrarian });
    expect(result.map(({ album }) => album.title)).toEqual(["More Jazz", "Fusion", "More Rock"]);
  });

  it("throws when a rated album has no embedding for the model", async () => {
    const db = await ratedSidecar();

    await expect(recommendAlbums(db, "clap", { liked: [999] })).rejects.toThrow(
      "rated album 999 has no clap embedding",
    );
    await expect(recommendAlbums(db, "clap", { liked: [1], disliked: [999] })).rejects.toThrow(
      "rated album 999 has no clap embedding",
    );
  });
});
