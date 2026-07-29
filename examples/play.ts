import type { Embedder } from "../src/embedding/embedder";
import { createEmbedder } from "../src/composition-root";
import { debug as logDebug, error as logError, setLogLevel } from "../src/logging/logger";

setLogLevel("debug");

async function main(): Promise<void> {
  const path = process.argv[2];
  if (path === undefined) {
    logError("usage: npm run dev -- <audio-file>");
    process.exitCode = 1;
    return;
  }

  const encoder: Embedder = await createEmbedder({
    embedder: { provider: "pann" },
  });
  const embedding = await encoder.embed(path);

  logDebug(embedding);
}

main().catch((error: unknown) => {
  logError(error);
  process.exitCode = 1;
});
