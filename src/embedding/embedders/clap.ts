import { pickSamples as defaultSamplePicker, type SamplePicker } from "../../domain/chunks";
import { normalize } from "../../domain/vector";
import type { Encoder } from "../../encoder/encoder";
import { ensureSampleRate, chunkedEmbedder, type Embedder } from "../embedder";

const CLAP_MODEL_ID = "Xenova/larger_clap_music_and_speech";

/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type ClapDevice = "cpu" | "cuda";

/** Weight precision. q8 suits CPUs; GPUs want fp16 (or fp32 to verify). */
export type ClapDtype = "q8" | "fp16" | "fp32";

/** Sample rate CLAP was trained on; its inputs must arrive at this rate. */
export const CLAP_SAMPLE_RATE = 48_000;

export interface ClapOptions {
  device?: ClapDevice;
  dtype?: ClapDtype;
}

interface ClapAudio {
  processor: (samples: Float32Array) => Promise<Record<string, unknown>>;
  model: (inputs: Record<string, unknown>) => Promise<{ audio_embeds: { data: Float32Array } }>;
}

export async function createClapEmbedder(
  encoder: Encoder,
  options: ClapOptions = {},
  samplePicker: SamplePicker = defaultSamplePicker,
): Promise<Embedder> {
  ensureSampleRate(encoder, CLAP_SAMPLE_RATE, "CLAP");
  const clap = await loadClap(options);
  return chunkedEmbedder(encoder, samplePicker, async (chunk) => {
    const inputs = await clap.processor(chunk);
    const embedding = await clap.model(inputs);
    // Normalize per chunk so every chunk weighs equally in the mean.
    return normalize(embedding.audio_embeds.data);
  });
}

/**
 * Download (first run only) and load the CLAP audio model.
 *
 * transformers.js is imported lazily so that merely importing this module
 * (e.g. from unit tests of the pure helpers above) does not pull in the
 * ONNX runtime. The defaults (`device: 'cpu'`, `dtype: 'fp32'`) run
 * everywhere; pass `device: 'cuda'` to hand inference to onnxruntime's
 * CUDA provider (Linux/NVIDIA, needs CUDA and cuDNN installed
 * system-wide), typically together with `dtype: 'fp16'`.
 *
 * The loaded objects are callable class instances with loosely typed call
 * signatures; the casts below pin them to the precise shapes we rely on.
 */
async function loadClap({ device = "cpu", dtype = "fp32" }: ClapOptions = {}): Promise<ClapAudio> {
  // Lazy import the transformers library so it doesnt import by importing basic.ts.
  const { AutoProcessor, ClapAudioModelWithProjection } = await import("@huggingface/transformers");
  const processor = await AutoProcessor.from_pretrained(CLAP_MODEL_ID);
  const model = await ClapAudioModelWithProjection.from_pretrained(CLAP_MODEL_ID, {
    dtype: dtype,
    device: device,
  });
  return {
    processor: processor as unknown as ClapAudio["processor"],
    model: model as unknown as ClapAudio["model"],
  };
}
