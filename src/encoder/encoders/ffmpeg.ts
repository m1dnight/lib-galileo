import * as fs from "node:fs";
import { spawn } from "node:child_process";
import { debug as logDebug } from "../../logging/logger";
import { EncoderError, type Encoder, type EncoderOptions } from "../encoder";

export class FfmpegEncoder implements Encoder {
  constructor(private readonly options: EncoderOptions) {}

  get sampleRate(): number {
    return this.options.sampleRate;
  }

  async encode_in_chunks(file_path: string): Promise<Float32Array[]> {
    // Verify the input is encodable.
    await ensureFileSizeAcceptable(file_path, this.options.maxFileSize);
    // Encode the waveform into the format required.
    const waveform = await decodeAudioMono(file_path, this.options.sampleRate);

    // Compute the chunks.
    return chunks(waveform, this.options.chunkSeconds * this.options.sampleRate);
  }
}

/**
 * Split a sample into smaller samples for feeding it into the models.
 */
function chunks(samples: Float32Array, chunkSize: number): Float32Array[] {
  const windows: Float32Array[] = [];
  for (let start = 0; start < samples.length; start += chunkSize) {
    const window = samples.subarray(start, start + chunkSize);
    if (window.length === chunkSize || windows.length === 0) {
      windows.push(window);
    }
  }
  return windows;
}

/**
 * Ensures the file is small enough to decode. Otherwise raises an error.
 */
async function ensureFileSizeAcceptable(filePath: string, maxFileSize: number): Promise<void> {
  const { size } = await fs.promises.stat(filePath);
  if (size >= maxFileSize) {
    throw new EncoderError(
      "file-too-large",
      `${filePath} is ${size} bytes, above the ${maxFileSize}-byte decode limit`,
    );
  }
}

/**
 * Decode a song file into a mono float array at the requested sample rate.
 *
 * At 48 kHz this means 48,000 floats per second of audio.
 */
function decodeAudioMono(filePath: string, sampleRate: number): Promise<Float32Array> {
  const ffmpegArgs = [
    "-v",
    "error", // only report actual errors on stderr
    "-i",
    filePath,
    "-f",
    "f32le", // raw 32-bit float samples...
    "-ac",
    "1", // ...downmixed to one channel...
    "-ar",
    String(sampleRate), // ...at the requested sample rate...
    "pipe:1", // ...written to stdout
  ];

  return new Promise((resolve, reject) => {
    const ffmpeg = spawn("ffmpeg", ffmpegArgs);

    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let settled = false;

    // Reject exactly once; later failure or success attempts become no-ops.
    const fail = (error: Error): void => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    };

    // On each data chunk, add it to the buffer.
    ffmpeg.stdout.on("data", (chunk: Buffer) => {
      stdout.push(chunk);
    });

    ffmpeg.on("error", (error: NodeJS.ErrnoException) => {
      fail(
        error.code === "ENOENT"
          ? new EncoderError("dependency-unavailable", "ffmpeg is not installed", {
              cause: error,
            })
          : new EncoderError("encoding-failed", `failed to spawn ffmpeg for ${filePath}`, {
              cause: error,
            }),
      );
    });

    // Collect stderr so a failed decode can report ffmpeg's own error message.
    ffmpeg.stderr.on("data", (chunk: Buffer) => {
      stderr.push(chunk);
    });

    // When the ffmpeg process is finished, finalize the buffer and return it.
    ffmpeg.on("close", (status) => {
      logDebug(`ffmpeg exited with status ${status}`);
      if (settled) {
        return;
      }
      if (status !== 0) {
        fail(
          new EncoderError(
            "encoding-failed",
            `ffmpeg failed for ${filePath} (exit ${status}): ${Buffer.concat(stderr).toString().trim()}`,
          ),
        );
        return;
      }
      // Buffer.concat returns a fresh, zero-offset allocation, so the
      // Float32Array view gets the 4-byte alignment it needs; the slice
      // also trims any trailing partial float.
      const raw = Buffer.concat(stdout);
      const floatCount = Math.floor(raw.byteLength / 4);
      if (floatCount === 0) {
        // e.g. a valid container with an empty audio stream: ffmpeg exits 0
        // but produces nothing. Fail here with the file name rather than
        // deep in mean() with a confusing "needs at least one vector".
        fail(new EncoderError("invalid-audio", `ffmpeg decoded no audio from ${filePath}`));
        return;
      }
      logDebug(`Decoded song into ${floatCount * 4} bytes`);
      settled = true;
      resolve(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + floatCount * 4)));
    });
  });
}
