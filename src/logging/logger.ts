import { format } from "node:util";

export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

const priority: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4,
};

const color = {
  debug: "\u001b[90m",
  info: "\u001b[37m",
  warn: "\u001b[33m",
  error: "\u001b[31m",
};

/** console.debug/info write to stdout; console.warn/error write to stderr. */
const streamFor = {
  debug: process.stdout,
  info: process.stdout,
  warn: process.stderr,
  error: process.stderr,
};

let currentLevel: LogLevel = "info";

/** undefined = auto-detect: color only when the destination stream is a TTY. */
let colorOverride: boolean | undefined;

export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

/** Force colors on or off; call with no argument to restore auto-detection. */
export function setLogColors(enabled?: boolean): void {
  colorOverride = enabled;
}

function shouldColor(level: Exclude<LogLevel, "silent">): boolean {
  return colorOverride ?? (streamFor[level].isTTY === true && process.env.NO_COLOR === undefined);
}

function log(level: Exclude<LogLevel, "silent">, data: unknown[]): void {
  if (priority[level] < priority[currentLevel]) {
    return;
  }
  const message = format(...data);
  console[level](shouldColor(level) ? `${color[level]}${message}\u001b[0m` : message);
}

export const debug = (...data: unknown[]): void => log("debug", data);
export const info = (...data: unknown[]): void => log("info", data);
export const warn = (...data: unknown[]): void => log("warn", data);
export const error = (...data: unknown[]): void => log("error", data);
