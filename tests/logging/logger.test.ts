import { afterEach, describe, expect, it, vi } from "vitest";
import { debug, error, info, setLogColors, setLogLevel, warn } from "../../src/logging/logger";

afterEach(() => {
  setLogLevel("info");
  setLogColors();
  vi.restoreAllMocks();
});

describe("logger", () => {
  it("filters and colors messages", () => {
    const debugOutput = vi.spyOn(console, "debug").mockImplementation(() => {});
    const infoOutput = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnOutput = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorOutput = vi.spyOn(console, "error").mockImplementation(() => {});
    setLogLevel("warn");
    setLogColors(true);

    debug("debug");
    info("info");
    warn("warn");
    error("error");

    expect(debugOutput).not.toHaveBeenCalled();
    expect(infoOutput).not.toHaveBeenCalled();
    expect(warnOutput).toHaveBeenCalledWith("\u001b[33mwarn\u001b[0m");
    expect(errorOutput).toHaveBeenCalledWith("\u001b[31merror\u001b[0m");
  });

  it("omits colors when disabled", () => {
    const warnOutput = vi.spyOn(console, "warn").mockImplementation(() => {});
    setLogColors(false);

    warn("warn");

    expect(warnOutput).toHaveBeenCalledWith("warn");
  });

  it("omits colors by default when the stream is not a TTY", () => {
    // vitest pipes stdout/stderr, so auto-detection must fall back to plain text.
    const warnOutput = vi.spyOn(console, "warn").mockImplementation(() => {});

    warn("warn");

    expect(warnOutput).toHaveBeenCalledWith("warn");
  });

  it("can disable all logging", () => {
    const errorOutput = vi.spyOn(console, "error").mockImplementation(() => {});
    setLogLevel("silent");

    error("error");

    expect(errorOutput).not.toHaveBeenCalled();
  });
});
