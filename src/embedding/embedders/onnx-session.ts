import * as ort from "onnxruntime-node";

/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type OnnxDevice = "cpu" | "cuda";

export interface OnnxSessionSpec {
  /** Path to the ONNX export of the model this embedder is built for. */
  modelPath: string;
  device: OnnxDevice;
  /** Human-readable model name, used in error messages (e.g. "MERT"). */
  modelName: string;
  /** Input tensor the embedder will feed. */
  inputName: string;
  /** Output tensor the embedder will read. */
  outputName: string;
}

/**
 * Load an ONNX model and verify it exposes the tensors the embedder is
 * going to use. Each embedder implements the preprocessing and output
 * handling of one specific model, so pointing it at the wrong file must
 * fail loudly here rather than as a cryptic shape error — or worse,
 * silently wrong embeddings — during inference.
 */
export async function createOnnxSession({
  modelPath,
  device,
  modelName,
  inputName,
  outputName,
}: OnnxSessionSpec): Promise<ort.InferenceSession> {
  let session: ort.InferenceSession;
  try {
    session = await ort.InferenceSession.create(modelPath, {
      // With cuda first, onnxruntime falls back to cpu if CUDA init fails.
      executionProviders: device === "cuda" ? ["cuda", "cpu"] : ["cpu"],
    });
  } catch (cause) {
    throw new Error(
      `failed to load the ${modelName} model from ${modelPath} — ` +
        `download the ${modelName} ONNX export and pass its location as modelPath`,
      { cause },
    );
  }

  if (!session.inputNames.includes(inputName) || !session.outputNames.includes(outputName)) {
    throw new Error(
      `${modelPath} does not look like a ${modelName} export: ` +
        `expected input "${inputName}" and output "${outputName}", ` +
        `found inputs [${session.inputNames.join(", ")}] and outputs [${session.outputNames.join(", ")}]`,
    );
  }
  return session;
}
