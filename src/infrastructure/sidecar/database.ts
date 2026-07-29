import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fromBuffer, normalize, toBuffer } from "../../domain/vector";
import { and, asc, desc, eq, inArray, notExists, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { drizzle } from "drizzle-orm/libsql";
import { migrate as runMigrations } from "drizzle-orm/libsql/migrator";
import {
  albumsTable,
  NewAlbum,
  songsTable,
  NewSong,
  songEmbeddingsTable,
  SongEmbedding,
  albumsEmbeddingsTable,
  AlbumEmbedding,
  EmbeddingModel,
  Song,
  Album,
  lovedAlbumsTable,
  playsTable,
  Play,
} from "./schema";

/**
 * Embeddings cross this module's boundary as unit vectors, never as blobs:
 * reads decode and re-normalize (vectors stored before normalization was
 * centralized can be shorter than unit length and would under-vote in
 * every centroid and mean), writes encode. The blob is a storage detail,
 * and this is the one module that knows about it.
 */
export type SongEmbeddingRecord = Omit<SongEmbedding, "embedding"> & { embedding: Float32Array };
export type AlbumEmbeddingRecord = Omit<AlbumEmbedding, "embedding"> & { embedding: Float32Array };

/** A song or album embedding to store, keyed by the beets id it belongs to. */
export interface NewEmbedding {
  beetsId: number;
  model: EmbeddingModel;
  embedding: Float32Array;
}

export type SidecarDatabase = ReturnType<typeof openDatabase>;

export function openDatabase(database: string) {
  return drizzle(database.startsWith("file:") ? database : `file:${database}`);
}

export async function migrate(db: SidecarDatabase) {
  // Several worker processes may share the sidecar file. WAL lets readers and
  // the writer coexist (persistent, stored in the db file); the busy timeout
  // makes a colliding writer wait instead of failing with SQLITE_BUSY, and is
  // per-connection, so it must run on every open — migrate() runs on every
  // startup, which is exactly that.
  await db.run(sql`PRAGMA journal_mode = WAL`);
  await db.run(sql`PRAGMA busy_timeout = 10000`);
  await runMigrations(db, { migrationsFolder: join(packageRoot(__dirname), "drizzle") });
}

/**
 * Rows per multi-row insert. Every row costs one bind parameter per column,
 * and SQLite caps the parameters per statement, so keep count * columns
 * comfortably below that limit.
 */
const INSERT_CHUNK_SIZE = 500;

function chunked<T>(rows: T[]): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < rows.length; i += INSERT_CHUNK_SIZE) {
    chunks.push(rows.slice(i, i + INSERT_CHUNK_SIZE));
  }
  return chunks;
}

export async function addAlbums(db: SidecarDatabase, albums: NewAlbum[]) {
  for (const chunk of chunked(albums)) {
    await db
      .insert(albumsTable)
      .values(chunk)
      .onConflictDoUpdate({
        target: albumsTable.beetsId,
        set: {
          artist: sql`excluded.artist`,
          title: sql`excluded.title`,
          artPath: sql`excluded.art_path`,
          genre: sql`excluded.genre`,
        },
      });
  }
}

export async function addSongs(db: SidecarDatabase, songs: NewSong[]) {
  for (const chunk of chunked(songs)) {
    await db
      .insert(songsTable)
      .values(chunk)
      .onConflictDoUpdate({
        target: songsTable.beetsId,
        set: {
          beetsAlbumId: sql`excluded.beets_album_id`,
          title: sql`excluded.title`,
          path: sql`excluded.path`,
          lengthSeconds: sql`excluded.length_seconds`,
        },
      });
  }
}

export async function addAlbum(db: SidecarDatabase, album: NewAlbum) {
  await db
    .insert(albumsTable)
    .values(album)
    .onConflictDoUpdate({
      target: albumsTable.beetsId,
      set: { artist: album.artist, title: album.title, artPath: album.artPath, genre: album.genre },
    });
}

export async function listSongsWithoutEmbedding(db: SidecarDatabase, model: EmbeddingModel): Promise<Song[]> {
  return db
    .select()
    .from(songsTable)
    .where(
      notExists(
        db
          .select({ id: songEmbeddingsTable.id })
          .from(songEmbeddingsTable)
          .where(and(eq(songEmbeddingsTable.beetsId, songsTable.beetsId), eq(songEmbeddingsTable.model, model))),
      ),
    )
    .orderBy(asc(songsTable.beetsAlbumId));
}

export async function listSongsForAlbum(db: SidecarDatabase, beetsAlbumId: number): Promise<Song[]> {
  return db.select().from(songsTable).where(eq(songsTable.beetsAlbumId, beetsAlbumId));
}

export async function listAlbumsWithoutEmbedding(db: SidecarDatabase, model: EmbeddingModel): Promise<Album[]> {
  return db
    .select()
    .from(albumsTable)
    .where(
      notExists(
        db
          .select({ id: albumsEmbeddingsTable.id })
          .from(albumsEmbeddingsTable)
          .where(and(eq(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), eq(albumsEmbeddingsTable.model, model))),
      ),
    );
}

/**
 * Albums whose songs all have an embedding for the given model but that lack
 * an album embedding themselves, with those songs preloaded — i.e. albums
 * ready to have an album embedding computed. Albums without any songs are
 * excluded.
 */
export async function listEmbeddable(
  db: SidecarDatabase,
  model: EmbeddingModel,
): Promise<(Album & { songs: (Song & { embedding: Float32Array })[] })[]> {
  // "Every song has an embedding" phrased as SQL: no song of this album exists
  // that lacks an embedding row for the model. The songs table appears both in
  // the outer join and in that check, hence the alias.
  const albumSongs = alias(songsTable, "album_songs");
  const rows = await db
    .select({ album: albumsTable, song: songsTable, embedding: songEmbeddingsTable.embedding })
    .from(albumsTable)
    .innerJoin(songsTable, eq(songsTable.beetsAlbumId, albumsTable.beetsId))
    // The where-clause guarantees every song has an embedding for the model,
    // so an inner join loses no rows.
    .innerJoin(
      songEmbeddingsTable,
      and(eq(songEmbeddingsTable.beetsId, songsTable.beetsId), eq(songEmbeddingsTable.model, model)),
    )
    .where(
      and(
        notExists(
          db
            .select({ id: albumsEmbeddingsTable.id })
            .from(albumsEmbeddingsTable)
            .where(and(eq(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), eq(albumsEmbeddingsTable.model, model))),
        ),
        notExists(
          db
            .select({ id: albumSongs.id })
            .from(albumSongs)
            .where(
              and(
                eq(albumSongs.beetsAlbumId, albumsTable.beetsId),
                notExists(
                  db
                    .select({ id: songEmbeddingsTable.id })
                    .from(songEmbeddingsTable)
                    .where(
                      and(eq(songEmbeddingsTable.beetsId, albumSongs.beetsId), eq(songEmbeddingsTable.model, model)),
                    ),
                ),
              ),
            ),
        ),
      ),
    );

  const byAlbum = new Map<number, Album & { songs: (Song & { embedding: Float32Array })[] }>();
  for (const { album, song, embedding } of rows) {
    let entry = byAlbum.get(album.id);
    if (!entry) {
      entry = { ...album, songs: [] };
      byAlbum.set(album.id, entry);
    }
    entry.songs.push({ ...song, embedding: normalize(fromBuffer(embedding)) });
  }
  return [...byAlbum.values()];
}

export async function listSongEmbeddings(db: SidecarDatabase, beetsId: number): Promise<SongEmbeddingRecord[]> {
  const rows = await db.select().from(songEmbeddingsTable).where(eq(songEmbeddingsTable.beetsId, beetsId));
  return rows.map((row) => ({ ...row, embedding: normalize(fromBuffer(row.embedding)) }));
}

export async function listAlbumsByBeetsIds(db: SidecarDatabase, beetsIds: readonly number[]): Promise<Album[]> {
  if (beetsIds.length === 0) {
    return [];
  }
  return db
    .select()
    .from(albumsTable)
    .where(inArray(albumsTable.beetsId, [...beetsIds]));
}

export async function listAlbumEmbeddings(db: SidecarDatabase, model: EmbeddingModel): Promise<AlbumEmbeddingRecord[]> {
  const rows = await db.select().from(albumsEmbeddingsTable).where(eq(albumsEmbeddingsTable.model, model));
  return rows.map((row) => ({ ...row, embedding: normalize(fromBuffer(row.embedding)) }));
}

export type AlbumWithSongTitles = Album & { songTitles: string[] };

/**
 * Every album with the titles of its songs — the searchable text of the
 * library. A left join, so albums without any songs still appear (they
 * are still findable by artist and title).
 */
export async function listAlbumsWithSongTitles(db: SidecarDatabase): Promise<AlbumWithSongTitles[]> {
  const rows = await db
    .select({ album: albumsTable, songTitle: songsTable.title })
    .from(albumsTable)
    .leftJoin(songsTable, eq(songsTable.beetsAlbumId, albumsTable.beetsId));

  const byAlbum = new Map<number, AlbumWithSongTitles>();
  for (const { album, songTitle } of rows) {
    let entry = byAlbum.get(album.id);
    if (!entry) {
      entry = { ...album, songTitles: [] };
      byAlbum.set(album.id, entry);
    }
    if (songTitle !== null) {
      entry.songTitles.push(songTitle);
    }
  }
  return [...byAlbum.values()];
}

export type AlbumWithEmbedding = Album & { embedding: Float32Array };

/**
 * Every album together with its embedding for the given model, decoded to
 * a unit vector — the blob is a storage encoding, and hiding it is this
 * layer's job. Re-normalized on load because vectors stored before
 * normalization was centralized can be shorter than unit length and would
 * otherwise under-vote in every centroid and mean.
 *
 * Albums not yet embedded for the model are absent — the inner join makes
 * an embedding without an album (or vice versa) unrepresentable rather
 * than something callers must check for.
 */
export async function listAlbumsWithEmbedding(
  db: SidecarDatabase,
  model: EmbeddingModel,
): Promise<AlbumWithEmbedding[]> {
  const rows = await db
    .select({ album: albumsTable, embedding: albumsEmbeddingsTable.embedding })
    .from(albumsTable)
    .innerJoin(
      albumsEmbeddingsTable,
      and(eq(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), eq(albumsEmbeddingsTable.model, model)),
    );
  return rows.map(({ album, embedding }) => ({ ...album, embedding: normalize(fromBuffer(embedding)) }));
}

export async function addSongEmbedding(db: SidecarDatabase, { beetsId, model, embedding }: NewEmbedding) {
  const encoded = toBuffer(embedding);
  await db
    .insert(songEmbeddingsTable)
    .values({ beetsId, model, embedding: encoded })
    .onConflictDoUpdate({
      target: [songEmbeddingsTable.beetsId, songEmbeddingsTable.model],
      set: { embedding: encoded },
    });
}

export async function addAlbumEmbedding(db: SidecarDatabase, { beetsId, model, embedding }: NewEmbedding) {
  const encoded = toBuffer(embedding);
  await db
    .insert(albumsEmbeddingsTable)
    .values({ beetsId, model, embedding: encoded })
    .onConflictDoUpdate({
      target: [albumsEmbeddingsTable.beetsId, albumsEmbeddingsTable.model],
      set: { embedding: encoded },
    });
}

export async function addSong(db: SidecarDatabase, song: NewSong) {
  await db
    .insert(songsTable)
    .values(song)
    .onConflictDoUpdate({
      target: songsTable.beetsId,
      set: {
        beetsAlbumId: song.beetsAlbumId,
        title: song.title,
        path: song.path,
        lengthSeconds: song.lengthSeconds,
      },
    });
}

export async function addPlay(db: SidecarDatabase, beetsId: number, playedAt: Date) {
  await db.insert(playsTable).values({ beetsId, playedAt });
}

/** All plays of one album, oldest first. */
export async function listPlays(db: SidecarDatabase, beetsId: number): Promise<Play[]> {
  return db.select().from(playsTable).where(eq(playsTable.beetsId, beetsId)).orderBy(asc(playsTable.playedAt));
}

/**
 * Mark an album as loved. Idempotent: loving an already-loved album keeps
 * the original row, so lovedAt remains the moment of first love.
 */
export async function loveAlbum(db: SidecarDatabase, beetsId: number, lovedAt: Date) {
  await db
    .insert(lovedAlbumsTable)
    .values({ beetsId, lovedAt })
    .onConflictDoNothing({ target: lovedAlbumsTable.beetsId });
}

export async function unloveAlbum(db: SidecarDatabase, beetsId: number) {
  await db.delete(lovedAlbumsTable).where(eq(lovedAlbumsTable.beetsId, beetsId));
}

/** Every loved album with its metadata, most recently loved first. */
export async function listLovedAlbums(db: SidecarDatabase): Promise<(Album & { lovedAt: Date })[]> {
  const rows = await db
    .select({ album: albumsTable, lovedAt: lovedAlbumsTable.lovedAt })
    .from(lovedAlbumsTable)
    .innerJoin(albumsTable, eq(albumsTable.beetsId, lovedAlbumsTable.beetsId))
    .orderBy(desc(lovedAlbumsTable.lovedAt));
  return rows.map(({ album, lovedAt }) => ({ ...album, lovedAt }));
}

// The migrations ship inside the package ("drizzle" in package.json files), so
// resolve them from the package root rather than the caller's cwd. Walking up
// to package.json works both from src/ (dev) and dist/ (built).
function packageRoot(from: string): string {
  let current = from;
  while (!existsSync(join(current, "package.json"))) {
    const parent = dirname(current);
    if (parent === current) {
      throw new Error("lib-galileo: could not locate package root to load migrations");
    }
    current = parent;
  }
  return current;
}
