import { type SamplePicker } from "./domain/chunks";
import type { Embedder } from "./embedding/embedder";
import { type ClapOptions } from "./embedding/embedders/clap";
import { type MertOptions } from "./embedding/embedders/mert";
import { type PannOptions } from "./embedding/embedders/pann";
/** Which model to embed with, paired with that model's own options. */
export type ModelConfiguration = {
    provider: "clap";
    options?: ClapOptions;
} | {
    provider: "pann";
    options: PannOptions;
} | {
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
export declare function createEmbedder({ model, maxFileSize, samplePicker, }: EmbedderConfiguration): Promise<Embedder>;
