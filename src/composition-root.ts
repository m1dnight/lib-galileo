import { pickSamples as defaultSamplePicker, type SamplePicker } from "./domain/chunks";
import type { Embedder } from "./embedding/embedder";
import { CLAP_SAMPLE_RATE, createClapEmbedder, type ClapOptions } from "./embedding/embedders/clap";
import { createMertEmbedder, MERT_SAMPLE_RATE, type MertOptions } from "./embedding/embedders/mert";
import { createPannEmbedder, PANN_SAMPLE_RATE, type PannOptions } from "./embedding/embedders/pann";
import type { Encoder } from "./encoder/encoder";
import { FfmpegEncoder } from "./encoder/encoders/ffmpeg";

const DEFAULT_MAX_FILE_SIZE = 1 << 30;

/** Which model to embed with, paired with that model's own options. */
export type ModelConfiguration =
  | {
      provider: "clap";
      options?: ClapOptions;
    }
  | {
      // PANN and MERT need options: their models are not shipped with the
      // package, so the caller must say where the ONNX export lives.
      provider: "pann";
      options: PannOptions;
    }
  | {
      provider: "mert";
      options: MertOptions;
    };

/** Everything needed to build an embedder: the model choice plus the
 * pipeline settings that apply regardless of model. */
export interface EmbedderConfiguration {
  model: ModelConfiguration;
  maxFileSize?: number;
  samplePicker?: SamplePicker;
}

/**
 * The composition root is the one place that knows which concrete adapters
 * satisfy the application's ports and how those adapters are connected.
 */
export async function createEmbedder({
  model,
  maxFileSize = DEFAULT_MAX_FILE_SIZE,
  samplePicker = defaultSamplePicker,
}: EmbedderConfiguration): Promise<Embedder> {
  switch (model.provider) {
    case "clap": {
      const encoder: Encoder = new FfmpegEncoder({
        sampleRate: CLAP_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize,
      });
      return createClapEmbedder(encoder, model.options, samplePicker);
    }
    case "pann": {
      const encoder: Encoder = new FfmpegEncoder({
        sampleRate: PANN_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize,
      });
      return createPannEmbedder(encoder, model.options, samplePicker);
    }
    case "mert": {
      const encoder: Encoder = new FfmpegEncoder({
        sampleRate: MERT_SAMPLE_RATE,
        chunkSeconds: 10,
        maxFileSize,
      });
      return createMertEmbedder(encoder, model.options, samplePicker);
    }
  }
}
