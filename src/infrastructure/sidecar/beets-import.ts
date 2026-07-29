import { Database, OPEN_READONLY } from "sqlite3";
import { addAlbums, addSongs, SidecarDatabase } from "./database";
import { NewAlbum, NewSong } from "./schema";

export async function importBeetsInto(beetsDatabasePath: string, sidecar: SidecarDatabase) {
  const beets = openBeetsDatabase(beetsDatabasePath);
  try {
    const albums = await listAlbums(beets);
    await addAlbums(sidecar, albums);
    console.log("Added albums");

    const songs = await listSongs(beets);
    await addSongs(sidecar, songs);
    console.log("Added songs");
    return { albums: albums.length, songs: songs.length };
  } finally {
    beets.close();
  }
}

export function openBeetsDatabase(database: string) {
  // Read-only: the beets library is the source of truth, we never write to it.
  return new Database(database, OPEN_READONLY);
}

export function listAlbums(database: Database) {
  const list_albums = `select
    albums.id as album_id,
    albums.artpath as artpath,
    albums.albumartist as artist,
    albums.album as album_title,
    albums.genre as album_genre
  from
    albums;`;

  return new Promise<NewAlbum[]>((resolve, reject) => {
    database.all(list_albums, (err, rows: any[]) => {
      if (err) return reject(err);
      resolve(
        rows.map((row) => {
          return {
            artPath: row.artpath === null ? null : (row.artpath as Buffer).toString("utf8"),
            artist: row.artist,
            beetsId: row.album_id,
            title: row.album_title,
            genre: row.album_genre,
          };
        }),
      );
    });
  });
}

export function listSongs(database: Database) {
  const list_songs = `select
    albums.id as album_id,
    items.id as item_id,
    items.title as item_title,
    items.path as item_path,
    items.length as item_length
  from
    albums
    join items on albums.id = items.album_id;`;

  return new Promise<NewSong[]>((resolve, reject) => {
    database.all(list_songs, (err, rows: any[]) => {
      if (err) return reject(err);
      resolve(
        rows.map((row) => {
          return {
            beetsAlbumId: row.album_id,
            beetsId: row.item_id,
            path: (row.item_path as Buffer).toString("utf8"),
            title: row.item_title,
            lengthSeconds: row.item_length,
          };
        }),
      );
    });
  });
}
