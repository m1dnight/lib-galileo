export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";
export declare function setLogLevel(level: LogLevel): void;
/** Force colors on or off; call with no argument to restore auto-detection. */
export declare function setLogColors(enabled?: boolean): void;
export declare const debug: (...data: unknown[]) => void;
export declare const info: (...data: unknown[]) => void;
export declare const warn: (...data: unknown[]) => void;
export declare const error: (...data: unknown[]) => void;
