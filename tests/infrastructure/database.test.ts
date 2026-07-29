import { describe, expect, it } from "vitest";
import {
  addAlbum,
  addAlbums,
  addSongs,
  listAlbumsWithSongTitles,
  listSongsForAlbum,
  migrate,
  openDatabase,
} from "../../src/infrastructure/sidecar/database";

describe("album upserts", () => {
  it("updates every field on re-import, genre included", async () => {
    const db = openDatabase(":memory:");
    await migrate(db);

    // First import: beets had no genre tag yet.
    await addAlbum(db, { beetsId: 1, artist: "Pink Floyd", title: "Animals", genre: null });
    // Re-import after tagging: the conflict path must carry the genre.
    await addAlbums(db, [{ beetsId: 1, artist: "Pink Floyd", title: "Animals", genre: "Progressive Rock" }]);

    const [album] = await listAlbumsWithSongTitles(db);
    expect(album.genre).toBe("Progressive Rock");

    // And the single-row variant takes the same round trip.
    await addAlbum(db, { beetsId: 1, artist: "Pink Floyd", title: "Animals", genre: "Prog" });
    const [updated] = await listAlbumsWithSongTitles(db);
    expect(updated.genre).toBe("Prog");
  });
});

describe("song upserts", () => {
  it("updates the length on re-import", async () => {
    const db = openDatabase(":memory:");
    await migrate(db);
    await addAlbum(db, { beetsId: 1, artist: "Pink Floyd", title: "Animals", genre: null });

    // First import predates the length column; re-import fills it in.
    await addSongs(db, [{ beetsId: 11, beetsAlbumId: 1, title: "Dogs", path: "/dogs.flac" }]);
    await addSongs(db, [
      { beetsId: 11, beetsAlbumId: 1, title: "Dogs", path: "/dogs.flac", lengthSeconds: 1024.7 },
    ]);

    const [song] = await listSongsForAlbum(db, 1);
    expect(song.lengthSeconds).toBeCloseTo(1024.7);
  });
});
