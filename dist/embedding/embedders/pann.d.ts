import { type SamplePicker } from "../../domain/chunks";
import type { Encoder } from "../../encoder/encoder";
import { type Embedder } from "../embedder";
import { type OnnxDevice } from "./onnx-session";
/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type PannDevice = OnnxDevice;
/** Sample rate CNN14 was trained on; its inputs must arrive at this rate. */
export declare const PANN_SAMPLE_RATE = 32000;
export interface PannOptions {
    /**
     * Path to the PANN CNN14 ONNX export. The model is not shipped with this
     * package; download it and point this at the .onnx file.
     */
    modelPath: string;
    device?: PannDevice;
}
export declare function createPannEmbedder(encoder: Encoder, { modelPath, device }: PannOptions, samplePicker?: SamplePicker): Promise<Embedder>;
