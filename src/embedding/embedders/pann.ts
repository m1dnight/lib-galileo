import * as ort from "onnxruntime-node";
import { pickSamples as defaultSamplePicker, type SamplePicker } from "../../domain/chunks";
import { normalize } from "../../domain/vector";
import type { Encoder } from "../../encoder/encoder";
import { ensureSampleRate, chunkedEmbedder, type Embedder } from "../embedder";
import { createOnnxSession, type OnnxDevice } from "./onnx-session";

/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type PannDevice = OnnxDevice;

/** Sample rate CNN14 was trained on; its inputs must arrive at this rate. */
export const PANN_SAMPLE_RATE = 32_000;

export interface PannOptions {
  /**
   * Path to the PANN CNN14 ONNX export. The model is not shipped with this
   * package; download it and point this at the .onnx file.
   */
  modelPath: string;
  device?: PannDevice;
}

export async function createPannEmbedder(
  encoder: Encoder,
  { modelPath, device = "cpu" }: PannOptions,
  samplePicker: SamplePicker = defaultSamplePicker,
): Promise<Embedder> {
  ensureSampleRate(encoder, PANN_SAMPLE_RATE, "PANN CNN14");
  // Load the model once, since it takes a minute to load it. We do not want
  // to load this for every song again and again.
  const session = await createOnnxSession({
    modelPath,
    device,
    modelName: "PANN CNN14",
    inputName: "waveform",
    outputName: "embedding",
  });
  return chunkedEmbedder(encoder, samplePicker, async (chunk) => {
    const input = new ort.Tensor("float32", chunk, [1, chunk.length]);
    const out = await session.run({ waveform: input });
    // Normalize per chunk so every chunk weighs equally in the mean.
    return normalize(out.embedding.data as Float32Array);
  });
}
