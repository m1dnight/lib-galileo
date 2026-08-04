"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  CLAP_SAMPLE_RATE: () => CLAP_SAMPLE_RATE,
  EMBEDDING_MODELS: () => EMBEDDING_MODELS,
  EncoderError: () => EncoderError,
  FfmpegEncoder: () => FfmpegEncoder,
  MERT_SAMPLE_RATE: () => MERT_SAMPLE_RATE,
  PANN_SAMPLE_RATE: () => PANN_SAMPLE_RATE,
  addAlbum: () => addAlbum,
  addAlbumEmbedding: () => addAlbumEmbedding,
  addAlbums: () => addAlbums,
  addPlay: () => addPlay,
  addSong: () => addSong,
  addSongEmbedding: () => addSongEmbedding,
  addSongs: () => addSongs,
  artistNovelty: () => artistNovelty,
  artistRarity: () => artistRarity,
  centroidNorm: () => centroidNorm,
  chunkedEmbedder: () => chunkedEmbedder,
  composePickers: () => composePickers,
  cosineSimilarity: () => cosineSimilarity,
  createClapEmbedder: () => createClapEmbedder,
  createEmbedder: () => createEmbedder,
  createMertEmbedder: () => createMertEmbedder,
  createPannEmbedder: () => createPannEmbedder,
  embedMissingAlbums: () => embedMissingAlbums,
  embedSongs: () => embedSongs,
  ensureSampleRate: () => ensureSampleRate,
  genreNovelty: () => genreNovelty,
  importBeetsInto: () => importBeetsInto,
  libraryStats: () => libraryStats,
  listAlbumEmbeddings: () => listAlbumEmbeddings,
  listAlbumsByBeetsIds: () => listAlbumsByBeetsIds,
  listAlbumsWithEmbedding: () => listAlbumsWithEmbedding,
  listAlbumsWithSongTitles: () => listAlbumsWithSongTitles,
  listAlbumsWithoutEmbedding: () => listAlbumsWithoutEmbedding,
  listEmbeddable: () => listEmbeddable,
  listLovedAlbums: () => listLovedAlbums,
  listPlays: () => listPlays,
  listSongEmbeddings: () => listSongEmbeddings,
  listSongsForAlbum: () => listSongsForAlbum,
  listSongsWithoutEmbedding: () => listSongsWithoutEmbedding,
  love: () => love,
  loveAlbum: () => loveAlbum,
  mean: () => mean,
  medoidIndex: () => medoidIndex,
  migrate: () => migrate,
  nearestDislikeScorer: () => nearestDislikeScorer,
  nearestNeighbors: () => nearestNeighbors,
  normalize: () => normalize,
  openDatabase: () => openDatabase,
  pickSamples: () => pickSamples,
  rankBy: () => rankBy,
  recommendAlbums: () => recommendAlbums,
  recordPlay: () => recordPlay,
  rocchioScorer: () => rocchioScorer,
  searchAlbums: () => searchAlbums,
  setLogColors: () => setLogColors,
  setLogLevel: () => setLogLevel,
  unlove: () => unlove,
  unloveAlbum: () => unloveAlbum
});
module.exports = __toCommonJS(index_exports);

// src/domain/vector.ts
function fromBuffer(buffer) {
  if (buffer.byteLength % Float32Array.BYTES_PER_ELEMENT !== 0) {
    throw new Error(`fromBuffer needs a byte length divisible by 4 (got ${buffer.byteLength})`);
  }
  return new Float32Array(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
}
function toBuffer(vector) {
  return Buffer.copyBytesFrom(vector);
}
function normalize(vector) {
  let sumOfSquares = 0;
  for (const value of vector) {
    sumOfSquares += value * value;
  }
  const norm = Math.sqrt(sumOfSquares);
  if (norm < 1e-12) {
    throw new Error("normalize is undefined for (nearly) zero vectors");
  }
  const unit = new Float32Array(vector.length);
  for (let i = 0; i < vector.length; i++) {
    unit[i] = vector[i] / norm;
  }
  return unit;
}
function cosineSimilarity(a, b) {
  if (a.length !== b.length) {
    throw new Error(`cosineSimilarity needs equal-length vectors (got ${a.length} and ${b.length})`);
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) {
    throw new Error("cosineSimilarity is undefined for all-zero vectors");
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
function mean(vectors) {
  if (vectors.length === 0) {
    throw new Error("mean needs at least one vector");
  }
  const mean2 = new Float32Array(vectors[0].length);
  for (const vector of vectors) {
    for (let i = 0; i < vector.length; i++) {
      mean2[i] += vector[i];
    }
  }
  for (let i = 0; i < mean2.length; i++) {
    mean2[i] /= vectors.length;
  }
  return mean2;
}
function centroidNorm(vectors) {
  const centroid = mean(vectors);
  let sumOfSquares = 0;
  for (const value of centroid) {
    sumOfSquares += value * value;
  }
  return Math.sqrt(sumOfSquares);
}
function nearestNeighbors(query, vectors, k) {
  return vectors.map((vector, index2) => ({ index: index2, similarity: cosineSimilarity(query, vector) })).sort((a, b) => b.similarity - a.similarity).slice(0, k);
}
function medoidIndex(vectors) {
  if (vectors.length === 0) {
    throw new Error("medoidIndex needs at least one vector");
  }
  let best = 0;
  let bestScore = -Infinity;
  for (let index2 = 0; index2 < vectors.length; index2++) {
    let score = 0;
    for (const other of vectors) {
      score += cosineSimilarity(vectors[index2], other);
    }
    if (score > bestScore) {
      best = index2;
      bestScore = score;
    }
  }
  return best;
}

// src/infrastructure/sidecar/database.ts
var import_node_fs = require("fs");
var import_node_path = require("path");
var import_drizzle_orm = require("drizzle-orm");
var import_sqlite_core2 = require("drizzle-orm/sqlite-core");
var import_libsql = require("drizzle-orm/libsql");
var import_migrator = require("drizzle-orm/libsql/migrator");

// src/infrastructure/sidecar/schema.ts
var import_sqlite_core = require("drizzle-orm/sqlite-core");
var albumsTable = (0, import_sqlite_core.sqliteTable)("albums", {
  id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
  beetsId: (0, import_sqlite_core.int)("beets_id").notNull().unique(),
  artist: (0, import_sqlite_core.text)().notNull(),
  title: (0, import_sqlite_core.text)().notNull(),
  artPath: (0, import_sqlite_core.text)("art_path"),
  genre: (0, import_sqlite_core.text)()
});
var songsTable = (0, import_sqlite_core.sqliteTable)(
  "songs",
  {
    id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
    beetsId: (0, import_sqlite_core.int)("beets_id").notNull().unique(),
    beetsAlbumId: (0, import_sqlite_core.int)("beets_album_id").references(() => albumsTable.beetsId),
    title: (0, import_sqlite_core.text)().notNull(),
    path: (0, import_sqlite_core.text)().notNull(),
    /** Track length in seconds, as beets measured it. */
    lengthSeconds: (0, import_sqlite_core.real)("length_seconds")
  },
  (table) => [(0, import_sqlite_core.index)("songs_beets_album_id").on(table.beetsAlbumId)]
);
var EMBEDDING_MODELS = ["pann", "mert", "clap"];
var songEmbeddingsTable = (0, import_sqlite_core.sqliteTable)(
  "song_embeddings",
  {
    id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
    beetsId: (0, import_sqlite_core.int)("beets_id").notNull(),
    embedding: (0, import_sqlite_core.blob)({ mode: "buffer" }).notNull(),
    model: (0, import_sqlite_core.text)({ enum: EMBEDDING_MODELS }).notNull()
  },
  (table) => [(0, import_sqlite_core.uniqueIndex)("song_embeddings_beets_id_model").on(table.beetsId, table.model)]
);
var albumsEmbeddingsTable = (0, import_sqlite_core.sqliteTable)(
  "album_embeddings",
  {
    id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
    beetsId: (0, import_sqlite_core.int)("beets_id").notNull(),
    embedding: (0, import_sqlite_core.blob)({ mode: "buffer" }).notNull(),
    model: (0, import_sqlite_core.text)({ enum: EMBEDDING_MODELS }).notNull()
  },
  (table) => [(0, import_sqlite_core.uniqueIndex)("album_embeddings_beets_id_model").on(table.beetsId, table.model)]
);
var playsTable = (0, import_sqlite_core.sqliteTable)(
  "plays",
  {
    id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
    beetsId: (0, import_sqlite_core.int)("beets_id").notNull().references(() => albumsTable.beetsId),
    playedAt: (0, import_sqlite_core.int)("played_at", { mode: "timestamp_ms" }).notNull()
  },
  (table) => [(0, import_sqlite_core.index)("plays_beets_id").on(table.beetsId)]
);
var lovedAlbumsTable = (0, import_sqlite_core.sqliteTable)("loved_albums", {
  id: (0, import_sqlite_core.int)().primaryKey({ autoIncrement: true }),
  beetsId: (0, import_sqlite_core.int)("beets_id").notNull().unique().references(() => albumsTable.beetsId),
  lovedAt: (0, import_sqlite_core.int)("loved_at", { mode: "timestamp_ms" }).notNull()
});

// src/infrastructure/sidecar/database.ts
function openDatabase(database) {
  return (0, import_libsql.drizzle)(database.startsWith("file:") ? database : `file:${database}`);
}
async function migrate(db) {
  await db.run(import_drizzle_orm.sql`PRAGMA journal_mode = WAL`);
  await db.run(import_drizzle_orm.sql`PRAGMA busy_timeout = 10000`);
  await (0, import_migrator.migrate)(db, { migrationsFolder: (0, import_node_path.join)(packageRoot(__dirname), "drizzle") });
}
var INSERT_CHUNK_SIZE = 500;
function chunked(rows) {
  const chunks2 = [];
  for (let i = 0; i < rows.length; i += INSERT_CHUNK_SIZE) {
    chunks2.push(rows.slice(i, i + INSERT_CHUNK_SIZE));
  }
  return chunks2;
}
async function addAlbums(db, albums) {
  for (const chunk of chunked(albums)) {
    await db.insert(albumsTable).values(chunk).onConflictDoUpdate({
      target: albumsTable.beetsId,
      set: {
        artist: import_drizzle_orm.sql`excluded.artist`,
        title: import_drizzle_orm.sql`excluded.title`,
        artPath: import_drizzle_orm.sql`excluded.art_path`,
        genre: import_drizzle_orm.sql`excluded.genre`
      }
    });
  }
}
async function addSongs(db, songs) {
  for (const chunk of chunked(songs)) {
    await db.insert(songsTable).values(chunk).onConflictDoUpdate({
      target: songsTable.beetsId,
      set: {
        beetsAlbumId: import_drizzle_orm.sql`excluded.beets_album_id`,
        title: import_drizzle_orm.sql`excluded.title`,
        path: import_drizzle_orm.sql`excluded.path`,
        lengthSeconds: import_drizzle_orm.sql`excluded.length_seconds`
      }
    });
  }
}
async function addAlbum(db, album) {
  await db.insert(albumsTable).values(album).onConflictDoUpdate({
    target: albumsTable.beetsId,
    set: { artist: album.artist, title: album.title, artPath: album.artPath, genre: album.genre }
  });
}
async function listSongsWithoutEmbedding(db, model) {
  return db.select().from(songsTable).where(
    (0, import_drizzle_orm.notExists)(
      db.select({ id: songEmbeddingsTable.id }).from(songEmbeddingsTable).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(songEmbeddingsTable.beetsId, songsTable.beetsId), (0, import_drizzle_orm.eq)(songEmbeddingsTable.model, model)))
    )
  ).orderBy((0, import_drizzle_orm.asc)(songsTable.beetsAlbumId));
}
async function listSongsForAlbum(db, beetsAlbumId) {
  return db.select().from(songsTable).where((0, import_drizzle_orm.eq)(songsTable.beetsAlbumId, beetsAlbumId));
}
async function listAlbumsWithoutEmbedding(db, model) {
  return db.select().from(albumsTable).where(
    (0, import_drizzle_orm.notExists)(
      db.select({ id: albumsEmbeddingsTable.id }).from(albumsEmbeddingsTable).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), (0, import_drizzle_orm.eq)(albumsEmbeddingsTable.model, model)))
    )
  );
}
async function listEmbeddable(db, model) {
  const albumSongs = (0, import_sqlite_core2.alias)(songsTable, "album_songs");
  const rows = await db.select({ album: albumsTable, song: songsTable, embedding: songEmbeddingsTable.embedding }).from(albumsTable).innerJoin(songsTable, (0, import_drizzle_orm.eq)(songsTable.beetsAlbumId, albumsTable.beetsId)).innerJoin(
    songEmbeddingsTable,
    (0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(songEmbeddingsTable.beetsId, songsTable.beetsId), (0, import_drizzle_orm.eq)(songEmbeddingsTable.model, model))
  ).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.notExists)(
        db.select({ id: albumsEmbeddingsTable.id }).from(albumsEmbeddingsTable).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), (0, import_drizzle_orm.eq)(albumsEmbeddingsTable.model, model)))
      ),
      (0, import_drizzle_orm.notExists)(
        db.select({ id: albumSongs.id }).from(albumSongs).where(
          (0, import_drizzle_orm.and)(
            (0, import_drizzle_orm.eq)(albumSongs.beetsAlbumId, albumsTable.beetsId),
            (0, import_drizzle_orm.notExists)(
              db.select({ id: songEmbeddingsTable.id }).from(songEmbeddingsTable).where(
                (0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(songEmbeddingsTable.beetsId, albumSongs.beetsId), (0, import_drizzle_orm.eq)(songEmbeddingsTable.model, model))
              )
            )
          )
        )
      )
    )
  );
  const byAlbum = /* @__PURE__ */ new Map();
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
async function listSongEmbeddings(db, beetsId) {
  const rows = await db.select().from(songEmbeddingsTable).where((0, import_drizzle_orm.eq)(songEmbeddingsTable.beetsId, beetsId));
  return rows.map((row) => ({ ...row, embedding: normalize(fromBuffer(row.embedding)) }));
}
async function listAlbumsByBeetsIds(db, beetsIds) {
  if (beetsIds.length === 0) {
    return [];
  }
  return db.select().from(albumsTable).where((0, import_drizzle_orm.inArray)(albumsTable.beetsId, [...beetsIds]));
}
async function listAlbumEmbeddings(db, model) {
  const rows = await db.select().from(albumsEmbeddingsTable).where((0, import_drizzle_orm.eq)(albumsEmbeddingsTable.model, model));
  return rows.map((row) => ({ ...row, embedding: normalize(fromBuffer(row.embedding)) }));
}
async function listAlbumsWithSongTitles(db) {
  const rows = await db.select({ album: albumsTable, songTitle: songsTable.title }).from(albumsTable).leftJoin(songsTable, (0, import_drizzle_orm.eq)(songsTable.beetsAlbumId, albumsTable.beetsId));
  const byAlbum = /* @__PURE__ */ new Map();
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
async function listAlbumsWithEmbedding(db, model) {
  const rows = await db.select({ album: albumsTable, embedding: albumsEmbeddingsTable.embedding }).from(albumsTable).innerJoin(
    albumsEmbeddingsTable,
    (0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(albumsEmbeddingsTable.beetsId, albumsTable.beetsId), (0, import_drizzle_orm.eq)(albumsEmbeddingsTable.model, model))
  );
  return rows.map(({ album, embedding }) => ({ ...album, embedding: normalize(fromBuffer(embedding)) }));
}
async function addSongEmbedding(db, { beetsId, model, embedding }) {
  const encoded = toBuffer(embedding);
  await db.insert(songEmbeddingsTable).values({ beetsId, model, embedding: encoded }).onConflictDoUpdate({
    target: [songEmbeddingsTable.beetsId, songEmbeddingsTable.model],
    set: { embedding: encoded }
  });
}
async function addAlbumEmbedding(db, { beetsId, model, embedding }) {
  const encoded = toBuffer(embedding);
  await db.insert(albumsEmbeddingsTable).values({ beetsId, model, embedding: encoded }).onConflictDoUpdate({
    target: [albumsEmbeddingsTable.beetsId, albumsEmbeddingsTable.model],
    set: { embedding: encoded }
  });
}
async function addSong(db, song) {
  await db.insert(songsTable).values(song).onConflictDoUpdate({
    target: songsTable.beetsId,
    set: {
      beetsAlbumId: song.beetsAlbumId,
      title: song.title,
      path: song.path,
      lengthSeconds: song.lengthSeconds
    }
  });
}
async function addPlay(db, beetsId, playedAt) {
  await db.insert(playsTable).values({ beetsId, playedAt });
}
async function listPlays(db, beetsId) {
  return db.select().from(playsTable).where((0, import_drizzle_orm.eq)(playsTable.beetsId, beetsId)).orderBy((0, import_drizzle_orm.asc)(playsTable.playedAt));
}
async function loveAlbum(db, beetsId, lovedAt) {
  await db.insert(lovedAlbumsTable).values({ beetsId, lovedAt }).onConflictDoNothing({ target: lovedAlbumsTable.beetsId });
}
async function unloveAlbum(db, beetsId) {
  await db.delete(lovedAlbumsTable).where((0, import_drizzle_orm.eq)(lovedAlbumsTable.beetsId, beetsId));
}
async function listLovedAlbums(db) {
  const rows = await db.select({ album: albumsTable, lovedAt: lovedAlbumsTable.lovedAt }).from(lovedAlbumsTable).innerJoin(albumsTable, (0, import_drizzle_orm.eq)(albumsTable.beetsId, lovedAlbumsTable.beetsId)).orderBy((0, import_drizzle_orm.desc)(lovedAlbumsTable.lovedAt));
  return rows.map(({ album, lovedAt }) => ({ ...album, lovedAt }));
}
function packageRoot(from) {
  let current = from;
  while (!(0, import_node_fs.existsSync)((0, import_node_path.join)(current, "package.json"))) {
    const parent = (0, import_node_path.dirname)(current);
    if (parent === current) {
      throw new Error("lib-galileo: could not locate package root to load migrations");
    }
    current = parent;
  }
  return current;
}

// src/application/embed-library.ts
async function embedSongs(db, embedder, model, songs, options = {}) {
  let embedded = 0;
  let failed = 0;
  for (const song of songs) {
    try {
      const vector = await embedder.embed(song.path);
      await addSongEmbedding(db, { beetsId: song.beetsId, model, embedding: vector });
      embedded += 1;
      options.onProgress?.(embedded, songs.length, song);
    } catch (error) {
      failed += 1;
      options.onError?.(song, error);
    }
  }
  return { embedded, failed };
}
async function embedMissingAlbums(db, model) {
  const albums = await listEmbeddable(db, model);
  for (const album of albums) {
    const embeddings = album.songs.map((song) => song.embedding);
    await addAlbumEmbedding(db, {
      beetsId: album.beetsId,
      model,
      embedding: embeddings[medoidIndex(embeddings)]
    });
  }
  return albums.length;
}

// src/application/library-stats.ts
async function libraryStats(db, model) {
  const albums = await listAlbumsWithEmbedding(db, model);
  if (albums.length === 0) {
    throw new Error(`libraryStats: no album embeddings stored for ${model}`);
  }
  return {
    albums: albums.length,
    centroidNorm: centroidNorm(albums.map((album) => album.embedding))
  };
}

// src/domain/taste.ts
function preferenceVector(liked, disliked = [], gamma = 0.5) {
  if (liked.length === 0) {
    throw new Error("preferenceVector needs at least one liked vector");
  }
  const taste = mean(liked);
  if (disliked.length > 0) {
    const avoid = mean(disliked);
    if (avoid.length !== taste.length) {
      throw new Error(
        `preferenceVector needs equal-length vectors (liked ${taste.length}, disliked ${avoid.length})`
      );
    }
    for (let i = 0; i < taste.length; i++) {
      taste[i] -= gamma * avoid[i];
    }
  }
  return normalize(taste);
}
function rocchioScorer(liked, disliked = [], gamma) {
  const taste = preferenceVector(liked, disliked, gamma);
  return (candidate) => cosineSimilarity(taste, candidate);
}
function nearestDislikeScorer(liked, disliked = [], gamma = 0.5) {
  const taste = preferenceVector(liked);
  return (candidate) => {
    const attraction = cosineSimilarity(taste, candidate);
    if (disliked.length === 0) {
      return attraction;
    }
    const repulsion = Math.max(...disliked.map((dislike) => cosineSimilarity(candidate, dislike)));
    return attraction - gamma * repulsion;
  };
}

// src/application/recommend-albums.ts
function rankBy(albums, score, { exclude = [], limit = Infinity } = {}) {
  const excluded = new Set(exclude);
  return albums.filter((album) => !excluded.has(album.beetsId)).map(({ embedding, ...album }) => ({
    album,
    similarity: score(embedding)
  })).toSorted((a, b) => b.similarity - a.similarity).slice(0, limit);
}
async function recommendAlbums(db, model, {
  liked,
  disliked = [],
  played = [],
  skipped = [],
  gamma,
  scorer = rocchioScorer,
  picker,
  limit = 10
}) {
  const albums = await listAlbumsWithEmbedding(db, model);
  const albumFor = (beetsId) => {
    const album = albums.find((candidate) => candidate.beetsId === beetsId);
    if (!album) {
      throw new Error(`recommendAlbums: rated album ${beetsId} has no ${model} embedding`);
    }
    return album;
  };
  const likedAlbums = liked.map(albumFor);
  const dislikedAlbums = disliked.map(albumFor);
  const playedAlbums = played.map(albumFor);
  const skippedAlbums = skipped.map(albumFor);
  const score = scorer(
    likedAlbums.map((album) => album.embedding),
    dislikedAlbums.map((album) => album.embedding),
    gamma
  );
  const ranked = rankBy(albums, score, { exclude: [...liked, ...disliked] });
  const picked = picker ? picker(ranked, {
    liked: likedAlbums,
    disliked: dislikedAlbums,
    played: playedAlbums,
    skipped: skippedAlbums
  }) : ranked;
  return picked.slice(0, limit);
}

// src/application/search-albums.ts
function matchesEveryWord(album, words) {
  const haystack = [album.artist, album.title, ...album.songTitles].map((field) => field.toLowerCase());
  return words.every((word) => haystack.some((field) => field.includes(word)));
}
async function searchAlbums(db, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  const albums = await listAlbumsWithSongTitles(db);
  return albums.filter((album) => matchesEveryWord(album, words)).map(({ songTitles, ...album }) => album).toSorted((a, b) => a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title));
}

// src/application/listening.ts
async function ensureInLibrary(db, beetsId, action) {
  const [album] = await listAlbumsByBeetsIds(db, [beetsId]);
  if (!album) {
    throw new Error(`${action}: album ${beetsId} is not in the library`);
  }
}
async function love(db, beetsId, lovedAt = /* @__PURE__ */ new Date()) {
  await ensureInLibrary(db, beetsId, "love");
  await loveAlbum(db, beetsId, lovedAt);
}
async function unlove(db, beetsId) {
  await unloveAlbum(db, beetsId);
}
async function recordPlay(db, beetsId, playedAt = /* @__PURE__ */ new Date()) {
  await ensureInLibrary(db, beetsId, "recordPlay");
  await addPlay(db, beetsId, playedAt);
}

// src/application/picker.ts
function composePickers(...pickers) {
  return (ranked, context) => pickers.reduce((list, picker) => picker(list, context), [...ranked]);
}
function artistNovelty(bonus) {
  return (ranked, { liked }) => {
    const knownArtists = new Set(liked.map((album) => album.artist.toLowerCase()));
    const boosted = ({ album, similarity }) => {
      const isKnownArtist = knownArtists.has(album.artist.toLowerCase());
      return similarity + (isKnownArtist ? 0 : bonus);
    };
    return ranked.map((entry) => ({ ...entry, similarity: boosted(entry) })).toSorted((a, b) => b.similarity - a.similarity);
  };
}
function artistRarity(bonus) {
  return (ranked, { played, skipped }) => {
    const counts = /* @__PURE__ */ new Map();
    for (const album of [...played, ...skipped]) {
      const artist = album.artist.toLowerCase();
      counts.set(artist, (counts.get(artist) ?? 0) + 1);
    }
    const boosted = ({ album, similarity }) => {
      const occurrences = counts.get(album.artist.toLowerCase()) ?? 0;
      const boost = 1 / (1 + Math.log1p(occurrences));
      return similarity + boost * bonus;
    };
    return ranked.map((entry) => ({ ...entry, similarity: boosted(entry) })).toSorted((a, b) => b.similarity - a.similarity);
  };
}
function genreNovelty(bonus) {
  return (ranked, { liked }) => {
    const groups = Map.groupBy(liked, (album) => album.genre);
    const counts = new Map([...groups].map(([genre, albums]) => [genre, albums.length]));
    const boosted = ({ album, similarity }) => {
      const boost = 1 / (1 + Math.log1p(counts.get(album.genre) ?? 0));
      return similarity + boost * bonus;
    };
    return ranked.map((entry) => ({ ...entry, similarity: boosted(entry) })).toSorted((a, b) => b.similarity - a.similarity);
  };
}

// src/domain/chunks.ts
function pickSamples(subSamples) {
  const size = subSamples.length;
  const indices = new Set([0.2, 0.5, 0.8].map((fraction) => Math.trunc(size * fraction)));
  return [...indices].map((index2) => subSamples[index2]);
}

// src/embedding/embedder.ts
function chunkedEmbedder(encoder, samplePicker, embedChunk2) {
  return {
    async embed(filePath) {
      const picked = samplePicker(await encoder.encode_in_chunks(filePath));
      const embeddings = await Promise.all(picked.map((chunk) => embedChunk2(chunk)));
      return normalize(mean(embeddings));
    }
  };
}
function ensureSampleRate(encoder, required, modelName) {
  if (encoder.sampleRate !== required) {
    throw new Error(`${modelName} needs ${required} Hz audio, got an encoder producing ${encoder.sampleRate} Hz`);
  }
}

// src/embedding/embedders/clap.ts
var CLAP_MODEL_ID = "Xenova/larger_clap_music_and_speech";
var CLAP_SAMPLE_RATE = 48e3;
async function createClapEmbedder(encoder, options = {}, samplePicker = pickSamples) {
  ensureSampleRate(encoder, CLAP_SAMPLE_RATE, "CLAP");
  const clap = await loadClap(options);
  return chunkedEmbedder(encoder, samplePicker, async (chunk) => {
    const inputs = await clap.processor(chunk);
    const embedding = await clap.model(inputs);
    return normalize(embedding.audio_embeds.data);
  });
}
async function loadClap({ device = "cpu", dtype = "fp32" } = {}) {
  const { AutoProcessor, ClapAudioModelWithProjection } = await import("@huggingface/transformers");
  const processor = await AutoProcessor.from_pretrained(CLAP_MODEL_ID);
  const model = await ClapAudioModelWithProjection.from_pretrained(CLAP_MODEL_ID, {
    dtype,
    device
  });
  return {
    processor,
    model
  };
}

// src/embedding/embedders/mert.ts
var ort2 = __toESM(require("onnxruntime-node"));

// src/embedding/embedders/onnx-session.ts
var ort = __toESM(require("onnxruntime-node"));
async function createOnnxSession({
  modelPath,
  device,
  modelName,
  inputName,
  outputName
}) {
  let session;
  try {
    session = await ort.InferenceSession.create(modelPath, {
      // With cuda first, onnxruntime falls back to cpu if CUDA init fails.
      executionProviders: device === "cuda" ? ["cuda", "cpu"] : ["cpu"]
    });
  } catch (cause) {
    throw new Error(
      `failed to load the ${modelName} model from ${modelPath} \u2014 download the ${modelName} ONNX export and pass its location as modelPath`,
      { cause }
    );
  }
  if (!session.inputNames.includes(inputName) || !session.outputNames.includes(outputName)) {
    throw new Error(
      `${modelPath} does not look like a ${modelName} export: expected input "${inputName}" and output "${outputName}", found inputs [${session.inputNames.join(", ")}] and outputs [${session.outputNames.join(", ")}]`
    );
  }
  return session;
}

// src/embedding/embedders/mert.ts
var MERT_SAMPLE_RATE = 24e3;
async function createMertEmbedder(encoder, { modelPath, layers = "all", device = "cpu" }, samplePicker = pickSamples) {
  ensureSampleRate(encoder, MERT_SAMPLE_RATE, "MERT");
  const session = await createOnnxSession({
    modelPath,
    device,
    modelName: "MERT",
    inputName: "input_values",
    outputName: "layer_embeddings"
  });
  return chunkedEmbedder(encoder, samplePicker, (chunk) => embedChunk(session, layers, chunk));
}
async function embedChunk(session, selection, chunk) {
  const input = new ort2.Tensor("float32", normalizeWaveform(chunk), [1, chunk.length]);
  const output = await session.run({ input_values: input });
  const tensor = output.layer_embeddings;
  const [, layerCount, hiddenSize] = tensor.dims;
  const layers = resolveLayers(selection, layerCount);
  if (layers.length === 0) {
    throw new Error("MERT needs at least one valid layer");
  }
  const data = tensor.data;
  const embedding = new Float32Array(hiddenSize);
  for (const layer of layers) {
    const offset = layer * hiddenSize;
    for (let index2 = 0; index2 < hiddenSize; index2++) {
      embedding[index2] += data[offset + index2];
    }
  }
  for (let index2 = 0; index2 < hiddenSize; index2++) {
    embedding[index2] /= layers.length;
  }
  return embedding;
}
function normalizeWaveform(waveform) {
  let average = 0;
  for (const sample of waveform) {
    average += sample;
  }
  average /= waveform.length;
  let variance = 0;
  for (const sample of waveform) {
    const difference = sample - average;
    variance += difference * difference;
  }
  const standardDeviation = Math.sqrt(variance / waveform.length + 1e-7);
  return Float32Array.from(waveform, (sample) => (sample - average) / standardDeviation);
}
function resolveLayers(selection, layerCount) {
  if (selection === "all") {
    return Array.from({ length: layerCount }, (_, index2) => index2);
  }
  return [...new Set(selection.filter((index2) => Number.isInteger(index2) && index2 >= 0 && index2 < layerCount))];
}

// src/embedding/embedders/pann.ts
var ort3 = __toESM(require("onnxruntime-node"));
var PANN_SAMPLE_RATE = 32e3;
async function createPannEmbedder(encoder, { modelPath, device = "cpu" }, samplePicker = pickSamples) {
  ensureSampleRate(encoder, PANN_SAMPLE_RATE, "PANN CNN14");
  const session = await createOnnxSession({
    modelPath,
    device,
    modelName: "PANN CNN14",
    inputName: "waveform",
    outputName: "embedding"
  });
  return chunkedEmbedder(encoder, samplePicker, async (chunk) => {
    const input = new ort3.Tensor("float32", chunk, [1, chunk.length]);
    const out = await session.run({ waveform: input });
    return normalize(out.embedding.data);
  });
}

// src/encoder/encoders/ffmpeg.ts
var fs = __toESM(require("fs"));
var import_node_child_process = require("child_process");

// src/logging/logger.ts
var import_node_util = require("util");
var priority = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4
};
var color = {
  debug: "\x1B[90m",
  info: "\x1B[37m",
  warn: "\x1B[33m",
  error: "\x1B[31m"
};
var streamFor = {
  debug: process.stdout,
  info: process.stdout,
  warn: process.stderr,
  error: process.stderr
};
var currentLevel = "info";
var colorOverride;
function setLogLevel(level) {
  currentLevel = level;
}
function setLogColors(enabled) {
  colorOverride = enabled;
}
function shouldColor(level) {
  return colorOverride ?? (streamFor[level].isTTY === true && process.env.NO_COLOR === void 0);
}
function log(level, data) {
  if (priority[level] < priority[currentLevel]) {
    return;
  }
  const message = (0, import_node_util.format)(...data);
  console[level](shouldColor(level) ? `${color[level]}${message}\x1B[0m` : message);
}
var debug = (...data) => log("debug", data);

// src/encoder/encoder.ts
var EncoderError = class extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.code = code;
  }
  code;
  name = "EncoderError";
};

// src/encoder/encoders/ffmpeg.ts
var FfmpegEncoder = class {
  constructor(options) {
    this.options = options;
  }
  options;
  get sampleRate() {
    return this.options.sampleRate;
  }
  async encode_in_chunks(file_path) {
    await ensureFileSizeAcceptable(file_path, this.options.maxFileSize);
    const waveform = await decodeAudioMono(file_path, this.options.sampleRate);
    return chunks(waveform, this.options.chunkSeconds * this.options.sampleRate);
  }
};
function chunks(samples, chunkSize) {
  const windows = [];
  for (let start = 0; start < samples.length; start += chunkSize) {
    const window = samples.subarray(start, start + chunkSize);
    if (window.length === chunkSize || windows.length === 0) {
      windows.push(window);
    }
  }
  return windows;
}
async function ensureFileSizeAcceptable(filePath, maxFileSize) {
  const { size } = await fs.promises.stat(filePath);
  if (size >= maxFileSize) {
    throw new EncoderError(
      "file-too-large",
      `${filePath} is ${size} bytes, above the ${maxFileSize}-byte decode limit`
    );
  }
}
function decodeAudioMono(filePath, sampleRate) {
  const ffmpegArgs = [
    "-v",
    "error",
    // only report actual errors on stderr
    "-i",
    filePath,
    "-f",
    "f32le",
    // raw 32-bit float samples...
    "-ac",
    "1",
    // ...downmixed to one channel...
    "-ar",
    String(sampleRate),
    // ...at the requested sample rate...
    "pipe:1"
    // ...written to stdout
  ];
  return new Promise((resolve, reject) => {
    const ffmpeg = (0, import_node_child_process.spawn)("ffmpeg", ffmpegArgs);
    const stdout = [];
    const stderr = [];
    let settled = false;
    const fail = (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    };
    ffmpeg.stdout.on("data", (chunk) => {
      stdout.push(chunk);
    });
    ffmpeg.on("error", (error) => {
      fail(
        error.code === "ENOENT" ? new EncoderError("dependency-unavailable", "ffmpeg is not installed", {
          cause: error
        }) : new EncoderError("encoding-failed", `failed to spawn ffmpeg for ${filePath}`, {
          cause: error
        })
      );
    });
    ffmpeg.stderr.on("data", (chunk) => {
      stderr.push(chunk);
    });
    ffmpeg.on("close", (status) => {
      debug(`ffmpeg exited with status ${status}`);
      if (settled) {
        return;
      }
      if (status !== 0) {
        fail(
          new EncoderError(
            "encoding-failed",
            `ffmpeg failed for ${filePath} (exit ${status}): ${Buffer.concat(stderr).toString().trim()}`
          )
        );
        return;
      }
      const raw = Buffer.concat(stdout);
      const floatCount = Math.floor(raw.byteLength / 4);
      if (floatCount === 0) {
        fail(new EncoderError("invalid-audio", `ffmpeg decoded no audio from ${filePath}`));
        return;
      }
      debug(`Decoded song into ${floatCount * 4} bytes`);
      settled = true;
      resolve(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + floatCount * 4)));
    });
  });
}

// src/composition-root.ts
var DEFAULT_MAX_FILE_SIZE = 1 << 30;
async function createEmbedder({
  model,
  maxFileSize = DEFAULT_MAX_FILE_SIZE,
  samplePicker = pickSamples
}) {
  switch (model.provider) {
    case "clap": {
      const encoder = new FfmpegEncoder({
        sampleRate: CLAP_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize
      });
      return createClapEmbedder(encoder, model.options, samplePicker);
    }
    case "pann": {
      const encoder = new FfmpegEncoder({
        sampleRate: PANN_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize
      });
      return createPannEmbedder(encoder, model.options, samplePicker);
    }
    case "mert": {
      const encoder = new FfmpegEncoder({
        sampleRate: MERT_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize
      });
      return createMertEmbedder(encoder, model.options, samplePicker);
    }
  }
}

// src/infrastructure/sidecar/beets-import.ts
var import_sqlite3 = require("sqlite3");
async function importBeetsInto(beetsDatabasePath, sidecar) {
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
function openBeetsDatabase(database) {
  return new import_sqlite3.Database(database, import_sqlite3.OPEN_READONLY);
}
function listAlbums(database) {
  const list_albums = `select
    albums.id as album_id,
    albums.artpath as artpath,
    albums.albumartist as artist,
    albums.album as album_title,
    albums.genre as album_genre
  from
    albums;`;
  return new Promise((resolve, reject) => {
    database.all(list_albums, (err, rows) => {
      if (err) return reject(err);
      resolve(
        rows.map((row) => {
          return {
            artPath: row.artpath === null ? null : row.artpath.toString("utf8"),
            artist: row.artist,
            beetsId: row.album_id,
            title: row.album_title,
            genre: row.album_genre
          };
        })
      );
    });
  });
}
function listSongs(database) {
  const list_songs = `select
    albums.id as album_id,
    items.id as item_id,
    items.title as item_title,
    items.path as item_path,
    items.length as item_length
  from
    albums
    join items on albums.id = items.album_id;`;
  return new Promise((resolve, reject) => {
    database.all(list_songs, (err, rows) => {
      if (err) return reject(err);
      resolve(
        rows.map((row) => {
          return {
            beetsAlbumId: row.album_id,
            beetsId: row.item_id,
            path: row.item_path.toString("utf8"),
            title: row.item_title,
            lengthSeconds: row.item_length
          };
        })
      );
    });
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CLAP_SAMPLE_RATE,
  EMBEDDING_MODELS,
  EncoderError,
  FfmpegEncoder,
  MERT_SAMPLE_RATE,
  PANN_SAMPLE_RATE,
  addAlbum,
  addAlbumEmbedding,
  addAlbums,
  addPlay,
  addSong,
  addSongEmbedding,
  addSongs,
  artistNovelty,
  artistRarity,
  centroidNorm,
  chunkedEmbedder,
  composePickers,
  cosineSimilarity,
  createClapEmbedder,
  createEmbedder,
  createMertEmbedder,
  createPannEmbedder,
  embedMissingAlbums,
  embedSongs,
  ensureSampleRate,
  genreNovelty,
  importBeetsInto,
  libraryStats,
  listAlbumEmbeddings,
  listAlbumsByBeetsIds,
  listAlbumsWithEmbedding,
  listAlbumsWithSongTitles,
  listAlbumsWithoutEmbedding,
  listEmbeddable,
  listLovedAlbums,
  listPlays,
  listSongEmbeddings,
  listSongsForAlbum,
  listSongsWithoutEmbedding,
  love,
  loveAlbum,
  mean,
  medoidIndex,
  migrate,
  nearestDislikeScorer,
  nearestNeighbors,
  normalize,
  openDatabase,
  pickSamples,
  rankBy,
  recommendAlbums,
  recordPlay,
  rocchioScorer,
  searchAlbums,
  setLogColors,
  setLogLevel,
  unlove,
  unloveAlbum
});
