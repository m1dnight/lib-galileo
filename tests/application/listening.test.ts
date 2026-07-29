import { describe, expect, it } from "vitest";
import { love, recordPlay, unlove } from "../../src/application/listening";
import {
  addAlbum,
  listLovedAlbums,
  listPlays,
  migrate,
  openDatabase,
  SidecarDatabase,
} from "../../src/infrastructure/sidecar/database";

async function librarySidecar(): Promise<SidecarDatabase> {
  const db = openDatabase(":memory:");
  await migrate(db);
  await addAlbum(db, { beetsId: 1, artist: "Pink Floyd", title: "Animals", genre: "rock" });
  await addAlbum(db, { beetsId: 2, artist: "Nick Drake", title: "Pink Moon", genre: "folk" });
  return db;
}

describe("love", () => {
  it("marks an album as loved, with its metadata and timestamp", async () => {
    const db = await librarySidecar();
    const moment = new Date("2026-07-31T20:00:00Z");

    await love(db, 1, moment);

    const loved = await listLovedAlbums(db);
    expect(loved).toHaveLength(1);
    expect(loved[0].title).toBe("Animals");
    expect(loved[0].lovedAt).toEqual(moment);
  });

  it("is idempotent: loving again keeps the first love's timestamp", async () => {
    const db = await librarySidecar();
    const first = new Date("2026-07-01T10:00:00Z");
    const again = new Date("2026-07-31T10:00:00Z");

    await love(db, 1, first);
    await love(db, 1, again);

    const loved = await listLovedAlbums(db);
    expect(loved).toHaveLength(1);
    expect(loved[0].lovedAt).toEqual(first);
  });

  it("lists the most recently loved first", async () => {
    const db = await librarySidecar();
    await love(db, 1, new Date("2026-07-01T10:00:00Z"));
    await love(db, 2, new Date("2026-07-15T10:00:00Z"));

    const loved = await listLovedAlbums(db);
    expect(loved.map(({ title }) => title)).toEqual(["Pink Moon", "Animals"]);
  });

  it("refuses albums that are not in the library", async () => {
    const db = await librarySidecar();
    await expect(love(db, 999)).rejects.toThrow("love: album 999 is not in the library");
  });
});

describe("unlove", () => {
  it("removes a loved album", async () => {
    const db = await librarySidecar();
    await love(db, 1);
    await love(db, 2);

    await unlove(db, 1);

    const loved = await listLovedAlbums(db);
    expect(loved.map(({ beetsId }) => beetsId)).toEqual([2]);
  });

  it("is a no-op for albums that were never loved", async () => {
    const db = await librarySidecar();
    await love(db, 1);

    await unlove(db, 999);

    expect(await listLovedAlbums(db)).toHaveLength(1);
  });
});

describe("recordPlay", () => {
  it("appends one event per listen, oldest first", async () => {
    const db = await librarySidecar();
    const earlier = new Date("2026-07-30T21:00:00Z");
    const later = new Date("2026-07-31T21:00:00Z");

    await recordPlay(db, 1, later);
    await recordPlay(db, 1, earlier);
    await recordPlay(db, 2, later);

    const plays = await listPlays(db, 1);
    expect(plays).toHaveLength(2);
    expect(plays.map(({ playedAt }) => playedAt)).toEqual([earlier, later]);
  });

  it("refuses albums that are not in the library", async () => {
    const db = await librarySidecar();
    await expect(recordPlay(db, 999)).rejects.toThrow("recordPlay: album 999 is not in the library");
  });
});
