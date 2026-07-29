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
export declare function createOnnxSession({ modelPath, device, modelName, inputName, outputName, }: OnnxSessionSpec): Promise<ort.InferenceSession>;
