import { describe, expect, it } from "vitest";
import { searchAlbums } from "../../src/application/search-albums";
import {
  addAlbum,
  addSongs,
  migrate,
  openDatabase,
  SidecarDatabase,
} from "../../src/infrastructure/sidecar/database";

async function musicSidecar(): Promise<SidecarDatabase> {
  const db = openDatabase(":memory:");
  await migrate(db);

  await addAlbum(db, { beetsId: 1, artist: "Pink Floyd", title: "Animals" });
  await addSongs(db, [
    { beetsId: 11, beetsAlbumId: 1, title: "Dogs", path: "/animals/dogs.flac" },
    { beetsId: 12, beetsAlbumId: 1, title: "Pigs on the Wing", path: "/animals/pigs.flac" },
  ]);

  await addAlbum(db, { beetsId: 2, artist: "Led Zeppelin", title: "IV" });
  await addSongs(db, [
    { beetsId: 21, beetsAlbumId: 2, title: "Black Dog", path: "/iv/black-dog.flac" },
    { beetsId: 22, beetsAlbumId: 2, title: "Stairway to Heaven", path: "/iv/stairway.flac" },
  ]);

  // No songs: still findable by artist and title.
  await addAlbum(db, { beetsId: 3, artist: "Nick Drake", title: "Pink Moon" });

  return db;
}

const titles = (albums: { title: string }[]) => albums.map(({ title }) => title);

describe("searchAlbums", () => {
  it("matches in artist, album title, and song titles", async () => {
    const db = await musicSidecar();

    expect(titles(await searchAlbums(db, "floyd"))).toEqual(["Animals"]);
    expect(titles(await searchAlbums(db, "stairway"))).toEqual(["IV"]);
    expect(titles(await searchAlbums(db, "moon"))).toEqual(["Pink Moon"]);
  });

  it("returns every album matching, sorted by artist then title", async () => {
    const db = await musicSidecar();

    // "pink": Pink Floyd by artist, Pink Moon by title; Nick Drake sorts first.
    expect(titles(await searchAlbums(db, "pink"))).toEqual(["Pink Moon", "Animals"]);
  });

  it("requires every word, but each may match a different field", async () => {
    const db = await musicSidecar();

    // "pink" in the artist, "dogs" in a song title of the same album.
    expect(titles(await searchAlbums(db, "pink dogs"))).toEqual(["Animals"]);
    // Both words match albums, but no single album has both.
    expect(await searchAlbums(db, "pink zeppelin")).toEqual([]);
  });

  it("is case-insensitive", async () => {
    const db = await musicSidecar();

    expect(titles(await searchAlbums(db, "PINK moOn"))).toEqual(["Pink Moon"]);
  });

  it("matches nothing on an empty or whitespace query", async () => {
    const db = await musicSidecar();

    expect(await searchAlbums(db, "")).toEqual([]);
    expect(await searchAlbums(db, "   ")).toEqual([]);
  });
});
