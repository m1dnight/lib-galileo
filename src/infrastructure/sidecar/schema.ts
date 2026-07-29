import { blob, index, int, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const albumsTable = sqliteTable("albums", {
  id: int().primaryKey({ autoIncrement: true }),
  beetsId: int("beets_id").notNull().unique(),
  artist: text().notNull(),
  title: text().notNull(),
  artPath: text("art_path"),
  genre: text(),
});

export const songsTable = sqliteTable(
  "songs",
  {
    id: int().primaryKey({ autoIncrement: true }),
    beetsId: int("beets_id").notNull().unique(),
    beetsAlbumId: int("beets_album_id").references(() => albumsTable.beetsId),
    title: text().notNull(),
    path: text().notNull(),
    /** Track length in seconds, as beets measured it. */
    lengthSeconds: real("length_seconds"),
  },
  (table) => [index("songs_beets_album_id").on(table.beetsAlbumId)],
);

export const EMBEDDING_MODELS = ["pann", "mert", "clap"] as const;
export type EmbeddingModel = (typeof EMBEDDING_MODELS)[number];

export const songEmbeddingsTable = sqliteTable(
  "song_embeddings",
  {
    id: int().primaryKey({ autoIncrement: true }),
    beetsId: int("beets_id").notNull(),
    embedding: blob({ mode: "buffer" }).notNull(),
    model: text({ enum: EMBEDDING_MODELS }).notNull(),
  },
  (table) => [uniqueIndex("song_embeddings_beets_id_model").on(table.beetsId, table.model)],
);

export const albumsEmbeddingsTable = sqliteTable(
  "album_embeddings",
  {
    id: int().primaryKey({ autoIncrement: true }),
    beetsId: int("beets_id").notNull(),
    embedding: blob({ mode: "buffer" }).notNull(),
    model: text({ enum: EMBEDDING_MODELS }).notNull(),
  },
  (table) => [uniqueIndex("album_embeddings_beets_id_model").on(table.beetsId, table.model)],
);

/**
 * One row per listen: an append-only event log. Counts and recency fall
 * out of queries over it ("most played", "not played lately"), which is
 * why it is not a play-count column on albums.
 */
export const playsTable = sqliteTable(
  "plays",
  {
    id: int().primaryKey({ autoIncrement: true }),
    beetsId: int("beets_id")
      .notNull()
      .references(() => albumsTable.beetsId),
    playedAt: int("played_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("plays_beets_id").on(table.beetsId)],
);

/**
 * Albums marked as loved: state, not events — the unique beetsId makes
 * loving idempotent, and lovedAt remembers the first time.
 */
export const lovedAlbumsTable = sqliteTable("loved_albums", {
  id: int().primaryKey({ autoIncrement: true }),
  beetsId: int("beets_id")
    .notNull()
    .unique()
    .references(() => albumsTable.beetsId),
  lovedAt: int("loved_at", { mode: "timestamp_ms" }).notNull(),
});

export type Album = typeof albumsTable.$inferSelect;
export type NewAlbum = typeof albumsTable.$inferInsert;
export type Song = typeof songsTable.$inferSelect;
export type NewSong = typeof songsTable.$inferInsert;
export type SongEmbedding = typeof songEmbeddingsTable.$inferSelect;
export type NewSongEmbedding = typeof songEmbeddingsTable.$inferInsert;
export type AlbumEmbedding = typeof albumsEmbeddingsTable.$inferSelect;
export type NewAlbumEmbedding = typeof albumsEmbeddingsTable.$inferInsert;
export type Play = typeof playsTable.$inferSelect;
export type LovedAlbum = typeof lovedAlbumsTable.$inferSelect;
