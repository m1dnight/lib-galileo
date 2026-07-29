import { beforeEach, describe, expect, it, vi } from "vitest";

const run = vi.fn(async () => ({
  layer_embeddings: {
    dims: [1, 3, 2],
    data: new Float32Array([
      1,
      0, // layer 0
      0,
      2, // layer 1
      3,
      0, // layer 2
    ]),
  },
}));

vi.mock("onnxruntime-node", () => ({
  InferenceSession: {
    create: vi.fn(async () => ({
      run,
      inputNames: ["input_values"],
      outputNames: ["layer_embeddings"],
    })),
  },
  Tensor: class {
    constructor(
      readonly type: string,
      readonly data: Float32Array,
      readonly dimensions: number[],
    ) {}
  },
}));

import type { SamplePicker } from "../../src/domain/chunks";
import { createMertEmbedder, MERT_SAMPLE_RATE } from "../../src/embedding/embedders/mert";
import type { Encoder } from "../../src/encoder/encoder";

beforeEach(() => {
  run.mockClear();
});

describe("createMertEmbedder", () => {
  it("normalizes the waveform and averages the selected layers", async () => {
    const chunk = new Float32Array([1, 2, 3]);
    const encoder: Encoder = {
      sampleRate: MERT_SAMPLE_RATE,
      encode_in_chunks: vi.fn(async () => [chunk]),
    };
    const samplePicker: SamplePicker = vi.fn((samples) => samples);
    const embedder = await createMertEmbedder(encoder, { modelPath: "mert.onnx", layers: [0, 2] }, samplePicker);

    const embedding = await embedder.embed("song.wav");

    expect(embedding).toEqual(new Float32Array([1, 0]));
    const input = run.mock.calls[0][0].input_values;
    expect(Array.from(input.data)).toEqual([
      expect.closeTo(-1.2247448, 6),
      expect.closeTo(0, 6),
      expect.closeTo(1.2247448, 6),
    ]);
  });
});
