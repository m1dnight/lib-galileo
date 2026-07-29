import * as ort from "onnxruntime-node";
import { pickSamples as defaultSamplePicker, type SamplePicker } from "../../domain/chunks";
import type { Encoder } from "../../encoder/encoder";
import { ensureSampleRate, chunkedEmbedder, type Embedder } from "../embedder";
import { createOnnxSession, type OnnxDevice } from "./onnx-session";

export type MertLayerSelection = readonly number[] | "all";

/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type MertDevice = OnnxDevice;

/** Sample rate MERT was trained on; its inputs must arrive at this rate. */
export const MERT_SAMPLE_RATE = 24_000;

export interface MertOptions {
  /**
   * Path to the MERT ONNX export. The model is not shipped with this
   * package; download it and point this at the .onnx file.
   */
  modelPath: string;
  /** Hidden-state layers to average. Defaults to every layer. */
  layers?: MertLayerSelection;
  device?: MertDevice;
}

export async function createMertEmbedder(
  encoder: Encoder,
  { modelPath, layers = "all", device = "cpu" }: MertOptions,
  samplePicker: SamplePicker = defaultSamplePicker,
): Promise<Embedder> {
  ensureSampleRate(encoder, MERT_SAMPLE_RATE, "MERT");
  const session = await createOnnxSession({
    modelPath,
    device,
    modelName: "MERT",
    inputName: "input_values",
    outputName: "layer_embeddings",
  });
  return chunkedEmbedder(encoder, samplePicker, (chunk) => embedChunk(session, layers, chunk));
}

async function embedChunk(
  session: ort.InferenceSession,
  selection: MertLayerSelection,
  chunk: Float32Array,
): Promise<Float32Array> {
  const input = new ort.Tensor("float32", normalizeWaveform(chunk), [1, chunk.length]);
  const output = await session.run({ input_values: input });
  const tensor = output.layer_embeddings;
  const [, layerCount, hiddenSize] = tensor.dims;
  const layers = resolveLayers(selection, layerCount);

  if (layers.length === 0) {
    throw new Error("MERT needs at least one valid layer");
  }

  const data = tensor.data as Float32Array;
  const embedding = new Float32Array(hiddenSize);
  for (const layer of layers) {
    const offset = layer * hiddenSize;
    for (let index = 0; index < hiddenSize; index++) {
      embedding[index] += data[offset + index];
    }
  }
  for (let index = 0; index < hiddenSize; index++) {
    embedding[index] /= layers.length;
  }
  return embedding;
}

/** Match the zero-mean, unit-variance preprocessing used by MERT. */
function normalizeWaveform(waveform: Float32Array): Float32Array {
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

function resolveLayers(selection: MertLayerSelection, layerCount: number): number[] {
  if (selection === "all") {
    return Array.from({ length: layerCount }, (_, index) => index);
  }
  return [...new Set(selection.filter((index) => Number.isInteger(index) && index >= 0 && index < layerCount))];
}
