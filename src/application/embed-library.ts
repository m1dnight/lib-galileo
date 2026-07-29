import { medoidIndex } from "../domain/vector";
import type { Embedder } from "../embedding/embedder";
import {
  addAlbumEmbedding,
  addSongEmbedding,
  listEmbeddable,
  type SidecarDatabase,
} from "../infrastructure/sidecar/database";
import type { EmbeddingModel } from "../infrastructure/sidecar/schema";

/**
 * A song ready to embed. Deliberately not the schema's Song: there `path`
 * is the path as beets stored it, here it is the absolute path of the file
 * on this machine. Resolving one into the other (prefixes, mounts) is the
 * caller's business, and the two meanings get two shapes so they cannot be
 * mixed up.
 */
export interface EmbeddableSong {
  beetsId: number;
  /** Absolute path of the audio file to embed. */
  path: string;
}

export interface EmbedSongsOptions {
  /** Called after each successfully embedded and stored song. */
  onProgress?: (done: number, total: number, song: EmbeddableSong) => void;
  /** Called for each song that fails; the run continues with the next one. */
  onError?: (song: EmbeddableSong, error: unknown) => void;
}

export interface EmbedSongsResult {
  embedded: number;
  failed: number;
}

/**
 * Embed the given songs with one model and store the results.
 *
 * Which songs to embed is deliberately the caller's decision — query the
 * sidecar (e.g. listSongsWithoutEmbedding), filter however you like
 * (sharding, sampling, retries), and resolve each song to an absolute path
 * before handing the list in. A song that fails is reported and skipped,
 * so one broken file cannot stop a long run.
 */
export async function embedSongs(
  db: SidecarDatabase,
  embedder: Embedder,
  model: EmbeddingModel,
  songs: readonly EmbeddableSong[],
  options: EmbedSongsOptions = {},
): Promise<EmbedSongsResult> {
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

/**
 * Embed every album that is ready for it: all of its songs already have an
 * embedding for the model, but the album itself has none. An album's
 * embedding is its medoid track — the song most similar to all the others.
 *
 * Unlike embedSongs, selection lives inside: "every song embedded, album
 * embedding missing" is the integrity rule that defines readiness, not a
 * policy the caller should vary. Returns the number of albums embedded.
 */
export async function embedMissingAlbums(db: SidecarDatabase, model: EmbeddingModel): Promise<number> {
  const albums = await listEmbeddable(db, model);

  for (const album of albums) {
    const embeddings = album.songs.map((song) => song.embedding);
    await addAlbumEmbedding(db, {
      beetsId: album.beetsId,
      model,
      embedding: embeddings[medoidIndex(embeddings)],
    });
  }
  return albums.length;
}
