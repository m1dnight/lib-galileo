import { type SamplePicker } from "../../domain/chunks";
import type { Encoder } from "../../encoder/encoder";
import { type Embedder } from "../embedder";
import { type OnnxDevice } from "./onnx-session";
export type MertLayerSelection = readonly number[] | "all";
/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type MertDevice = OnnxDevice;
/** Sample rate MERT was trained on; its inputs must arrive at this rate. */
export declare const MERT_SAMPLE_RATE = 24000;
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
export declare function createMertEmbedder(encoder: Encoder, { modelPath, layers, device }: MertOptions, samplePicker?: SamplePicker): Promise<Embedder>;
