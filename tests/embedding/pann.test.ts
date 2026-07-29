import { beforeEach, describe, expect, it, vi } from "vitest";

const run = vi.fn(async () => ({
  embedding: { data: new Float32Array([3, 4]) },
}));

vi.mock("onnxruntime-node", () => ({
  InferenceSession: {
    create: vi.fn(async () => ({
      run,
      inputNames: ["waveform"],
      outputNames: ["embedding"],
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
import type { Encoder } from "../../src/encoder/encoder";
import { createPannEmbedder, PANN_SAMPLE_RATE } from "../../src/embedding/embedders/pann";

beforeEach(() => {
  run.mockClear();
});

describe("createPannEmbedder", () => {
  it("uses the injected sample picker", async () => {
    const first = new Float32Array([1]);
    const second = new Float32Array([2]);
    const encoder: Encoder = {
      sampleRate: PANN_SAMPLE_RATE,
      encode_in_chunks: vi.fn(async () => [first, second]),
    };
    const samplePicker: SamplePicker = vi.fn((samples) => [samples[1]]);
    const embedder = await createPannEmbedder(encoder, { modelPath: "cnn14.onnx" }, samplePicker);

    const embedding = await embedder.embed("song.wav");

    expect(samplePicker).toHaveBeenCalledWith([first, second]);
    expect(run).toHaveBeenCalledOnce();
    expect(embedding).toEqual(new Float32Array([0.6, 0.8]));
  });
});
