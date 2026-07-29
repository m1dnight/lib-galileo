import { join } from "node:path";
import { sql } from "drizzle-orm";
import { embedMissingAlbums, embedSongs } from "../src/application/embed-library";
import { createEmbedder, ModelConfiguration } from "../src/composition-root";
import { importBeetsInto } from "../src/infrastructure/sidecar/beets-import";
import { libraryStats } from "../src/application/library-stats";
import {
  listSongsWithoutEmbedding,
  migrate,
  openDatabase,
  SidecarDatabase,
} from "../src/infrastructure/sidecar/database";
import { EmbeddingModel } from "../src/infrastructure/sidecar/schema";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`missing required environment variable ${name}`);
    process.exit(1);
  }
  return value;
}

const BEETS = requireEnv("BEETS_LIBRARY");
const FILE_PREFIX = requireEnv("FILE_PREFIX");
const DEVICE = process.env.DEVICE === "cuda" ? "cuda" : "cpu";
const SIDECAR = process.env.SIDECAR_DB ?? "sidecar.db";
const MERT_MODEL = process.env.MERT_MODEL ?? "models/mert/mert.onnx";
const PANN_MODEL = process.env.PANN_MODEL ?? "models/pann/cnn14.onnx";

/** Deployment policy: which device, precision, and model files to use here. */
function configFor(model: EmbeddingModel): ModelConfiguration {
  switch (model) {
    case "clap":
      return { provider: "clap", options: { device: DEVICE, dtype: DEVICE === "cuda" ? "fp16" : "fp32" } };
    case "mert":
      return { provider: "mert", options: { device: DEVICE, modelPath: MERT_MODEL } };
    case "pann":
      return { provider: "pann", options: { device: DEVICE, modelPath: PANN_MODEL } };
  }
}

async function embed(sidecar: SidecarDatabase, model: EmbeddingModel, shard: number, shards: number) {
  const songs = await listSongsWithoutEmbedding(sidecar, model);
  const toEmbed = songs
    .filter((song) => song.id % shards === shard)
    .map((song) => ({ beetsId: song.beetsId, path: join(FILE_PREFIX, song.path) }));
  const embedder = await createEmbedder({ model: configFor(model) });

  const { embedded, failed } = await embedSongs(sidecar, embedder, model, toEmbed, {
    onProgress: (done, total, song) =>
      console.log(`Shard ${shard}/${shards} ${model} embedded ${song.path} ${done}/${total}`),
    onError: (song, error) => console.error(`${model}: failed on ${song.path}:`, error),
  });
  console.log(`Shard ${shard}/${shards} ${model}: ${embedded} embedded, ${failed} failed`);
}

async function analyze() {
  const shard = Number(process.argv[3] ?? 0);
  const shards = Number(process.argv[4] ?? 1);
  const sidecar = openDatabase(SIDECAR);
  await sidecar.run(sql`PRAGMA busy_timeout = 60000`);

  if (!Number.isInteger(shard) || !Number.isInteger(shards) || shard < 0 || shard >= shards) {
    console.error("usage: tsx examples/import.ts analyze [shard] [shards]  (0 <= shard < shards)");
    process.exit(1);
  }

  const models = ["clap", "mert", "pann"];
  const shuffled = models.toSorted(() => Math.random() - 0.5);
  await embed(sidecar, shuffled[0] as EmbeddingModel, shard, shards);
  await embed(sidecar, shuffled[1] as EmbeddingModel, shard, shards);
  await embed(sidecar, shuffled[2] as EmbeddingModel, shard, shards);
}

async function importBeets() {
  const sidecar = openDatabase(SIDECAR);
  await sidecar.run(sql`PRAGMA busy_timeout = 60000`);
  await migrate(sidecar);

  const { albums, songs } = await importBeetsInto(BEETS, sidecar);
  console.log(`imported ${albums} albums, ${songs} songs`);
}

async function runEmbedAlbums() {
  const sidecar = openDatabase(SIDECAR);
  await sidecar.run(sql`PRAGMA busy_timeout = 60000`);
  await migrate(sidecar);

  for (const model of ["clap", "pann", "mert"] as const) {
    const count = await embedMissingAlbums(sidecar, model);
    console.log(`${model}: embedded ${count} albums`);
  }
}

async function stats() {
  const sidecar = openDatabase(SIDECAR);
  await sidecar.run(sql`PRAGMA busy_timeout = 60000`);

  console.log(await libraryStats(sidecar, "clap"));
  console.log(await libraryStats(sidecar, "mert"));
  console.log(await libraryStats(sidecar, "pann"));
}
switch (process.argv[2]) {
  case "analyze":
    analyze();
    break;
  case "embedalbums":
    runEmbedAlbums();
    break;
  case "stats":
    stats();
    break;
  case "importbeets":
    importBeets();
    break;
  default:
    console.error("usage: tsx examples/import.ts <analyze|embedalbums|stats|importbeets> [args]");
    process.exit(1);
}
