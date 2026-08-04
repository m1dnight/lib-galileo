export { embedMissingAlbums, embedSongs } from "./application/embed-library";
export type { EmbeddableSong, EmbedSongsOptions, EmbedSongsResult } from "./application/embed-library";
export { libraryStats } from "./application/library-stats";
export type { LibraryStats } from "./application/library-stats";
export { rankBy, recommendAlbums } from "./application/recommend-albums";
export { searchAlbums } from "./application/search-albums";
export { love, recordPlay, unlove } from "./application/listening";
export { artistNovelty, artistRarity, composePickers, genreNovelty } from "./application/picker";
export type { PickContext, Picker } from "./application/picker";
export type { RankByOptions, RecommendAlbumsOptions, SimilarAlbum } from "./application/recommend-albums";
export { pickSamples } from "./domain/chunks";
export type { SamplePicker } from "./domain/chunks";
export { nearestDislikeScorer, rocchioScorer } from "./domain/taste";
export type { TasteScorer, TasteScorerFactory } from "./domain/taste";
export { centroidNorm, cosineSimilarity, mean, medoidIndex, nearestNeighbors, normalize } from "./domain/vector";
export { createEmbedder } from "./composition-root";
export type { EmbedderConfiguration, ModelConfiguration } from "./composition-root";
export { ensureSampleRate, chunkedEmbedder } from "./embedding/embedder";
export type { EmbedChunk, Embedder } from "./embedding/embedder";
export { CLAP_SAMPLE_RATE, createClapEmbedder } from "./embedding/embedders/clap";
export type { ClapDevice, ClapDtype, ClapOptions } from "./embedding/embedders/clap";
export { createMertEmbedder, MERT_SAMPLE_RATE } from "./embedding/embedders/mert";
export type { MertDevice, MertLayerSelection, MertOptions } from "./embedding/embedders/mert";
export { createPannEmbedder, PANN_SAMPLE_RATE } from "./embedding/embedders/pann";
export type { PannDevice, PannOptions } from "./embedding/embedders/pann";
export { EncoderError } from "./encoder/encoder";
export type { Encoder, EncoderErrorCode, EncoderOptions } from "./encoder/encoder";
export { FfmpegEncoder } from "./encoder/encoders/ffmpeg";
export { setLogColors, setLogLevel } from "./logging/logger";
export type { LogLevel } from "./logging/logger";
export { importBeetsInto } from "./infrastructure/sidecar/beets-import";
export {
  addAlbum,
  addAlbums,
  addAlbumEmbedding,
  addSong,
  addSongs,
  addSongEmbedding,
  addPlay,
  listAlbumEmbeddings,
  listAlbumsByBeetsIds,
  listAlbumsWithEmbedding,
  listAlbumsWithSongTitles,
  listAlbumsWithoutEmbedding,
  listEmbeddable,
  listSongEmbeddings,
  listLovedAlbums,
  listPlays,
  listSongsForAlbum,
  listSongsWithoutEmbedding,
  loveAlbum,
  unloveAlbum,
  migrate,
  openDatabase,
} from "./infrastructure/sidecar/database";
export type {
  AlbumEmbeddingRecord,
  AlbumWithEmbedding,
  AlbumWithSongTitles,
  NewEmbedding,
  SidecarDatabase,
  SongEmbeddingRecord,
} from "./infrastructure/sidecar/database";
export { EMBEDDING_MODELS } from "./infrastructure/sidecar/schema";
export type { Album, EmbeddingModel, LovedAlbum, NewAlbum, NewSong, Play, Song } from "./infrastructure/sidecar/schema";
