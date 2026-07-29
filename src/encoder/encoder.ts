export interface EncoderOptions {
  sampleRate: number;
  maxFileSize: number;
  chunkSeconds: number;
}

export interface Encoder {
  /**
   * Sample rate of the audio this encoder produces, in Hz. Embedders check
   * it against the rate their model was trained on, so feeding a model
   * wrongly-sampled audio fails at construction instead of producing
   * silently wrong embeddings.
   */
  readonly sampleRate: number;
  encode_in_chunks(file_path: string): Promise<Float32Array[]>;
}

/**
 * Stable failure categories exposed by the encoder port.
 *
 * Concrete adapters translate implementation-specific failures into these
 * codes so callers do not need to understand FFmpeg or another backend.
 */
export type EncoderErrorCode =
  "dependency-unavailable" | "file-too-large" | "unsupported-format" | "invalid-audio" | "encoding-failed";

export class EncoderError extends Error {
  readonly name = "EncoderError";

  constructor(
    public readonly code: EncoderErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}
