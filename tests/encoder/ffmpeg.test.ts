import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { EncoderError } from "../../src/encoder/encoder";
import { FfmpegEncoder } from "../../src/encoder/encoders/ffmpeg";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe("FfmpegEncoder", () => {
  it("translates the file-size limit into a port-level error", async () => {
    const directory = await mkdtemp(join(tmpdir(), "lib-galileo-"));
    temporaryDirectories.push(directory);
    const filePath = join(directory, "audio.bin");
    await writeFile(filePath, Buffer.alloc(4));

    const encoder = new FfmpegEncoder({
      sampleRate: 32_000,
      chunkSeconds: 10,
      maxFileSize: 4,
    });

    await expect(encoder.encode_in_chunks(filePath)).rejects.toMatchObject({
      name: "EncoderError",
      code: "file-too-large",
    } satisfies Partial<EncoderError>);
  });
});
