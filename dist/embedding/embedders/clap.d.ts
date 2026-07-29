import { type SamplePicker } from "../../domain/chunks";
import type { Encoder } from "../../encoder/encoder";
import { type Embedder } from "../embedder";
/** Where inference runs: the CPU everywhere, or CUDA on an NVIDIA box. */
export type ClapDevice = "cpu" | "cuda";
/** Weight precision. q8 suits CPUs; GPUs want fp16 (or fp32 to verify). */
export type ClapDtype = "q8" | "fp16" | "fp32";
/** Sample rate CLAP was trained on; its inputs must arrive at this rate. */
export declare const CLAP_SAMPLE_RATE = 48000;
export interface ClapOptions {
    device?: ClapDevice;
    dtype?: ClapDtype;
}
export declare function createClapEmbedder(encoder: Encoder, options?: ClapOptions, samplePicker?: SamplePicker): Promise<Embedder>;
