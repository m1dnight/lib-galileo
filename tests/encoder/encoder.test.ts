import { describe, expect, it } from "vitest";
import { EncoderError } from "../../src/encoder/encoder";

describe("EncoderError", () => {
  it("exposes a stable port-level code and preserves its cause", () => {
    const cause = new Error("backend-specific failure");
    const error = new EncoderError("dependency-unavailable", "The encoder is unavailable", { cause });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("EncoderError");
    expect(error.code).toBe("dependency-unavailable");
    expect(error.message).toBe("The encoder is unavailable");
    expect(error.cause).toBe(cause);
  });
});
