import { type Encoder, type EncoderOptions } from "../encoder";
export declare class FfmpegEncoder implements Encoder {
    private readonly options;
    constructor(options: EncoderOptions);
    get sampleRate(): number;
    encode_in_chunks(file_path: string): Promise<Float32Array[]>;
}
