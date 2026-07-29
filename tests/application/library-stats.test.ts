import { describe, expect, it } from "vitest";
import { libraryStats } from "../../src/application/library-stats";
import {
  addAlbum,
  addAlbumEmbedding,
  migrate,
  openDatabase,
  SidecarDatabase,
} from "../../src/infrastructure/sidecar/database";
import type { EmbeddingModel } from "../../src/infrastructure/sidecar/schema";

async function emptySidecar(): Promise<SidecarDatabase> {
  const db = openDatabase(":memory:");
  await migrate(db);
  return db;
}

async function addEmbeddedAlbum(db: SidecarDatabase, beetsId: number, model: EmbeddingModel, ...values: number[]) {
  await addAlbum(db, { beetsId, artist: "artist", title: `album ${beetsId}` });
  await addAlbumEmbedding(db, { beetsId, model, embedding: new Float32Array(values) });
}

describe("libraryStats", () => {
  it("computes the centroid norm over the stored album embeddings", async () => {
    const db = await emptySidecar();
    // Two unit vectors 90° apart: norm² = (1 + cos 90°) / 2 → norm = √½.
    await addEmbeddedAlbum(db, 1, "pann", 1, 0);
    await addEmbeddedAlbum(db, 2, "pann", 0, 1);

    const stats = await libraryStats(db, "pann");
    expect(stats.albums).toBe(2);
    expect(stats.centroidNorm).toBeCloseTo(Math.SQRT1_2);
  });

  it("re-normalizes stored vectors, so magnitude cannot skew the result", async () => {
    const db = await emptySidecar();
    // Same directions as above, but one vector stored at length 2 (as
    // embeddings predating centralized normalization can be).
    await addEmbeddedAlbum(db, 1, "pann", 2, 0);
    await addEmbeddedAlbum(db, 2, "pann", 0, 1);

    const stats = await libraryStats(db, "pann");
    expect(stats.centroidNorm).toBeCloseTo(Math.SQRT1_2);
  });

  it("only sees embeddings of the requested model", async () => {
    const db = await emptySidecar();
    await addEmbeddedAlbum(db, 1, "pann", 1, 0);
    await addEmbeddedAlbum(db, 2, "clap", 0, 1);
    await addEmbeddedAlbum(db, 3, "clap", 1, 0);

    const stats = await libraryStats(db, "pann");
    expect(stats.albums).toBe(1);
    expect(stats.centroidNorm).toBeCloseTo(1);
  });

  it("throws when the model has no album embeddings", async () => {
    const db = await emptySidecar();
    await expect(libraryStats(db, "mert")).rejects.toThrow("no album embeddings stored for mert");
  });
});
