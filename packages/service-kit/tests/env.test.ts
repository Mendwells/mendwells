import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { baseEnvSchema, databaseUrlSchema, parseEnv } from "../src/index";

const SENTINEL = "SECRET-SENTINEL-123";
const schema = baseEnvSchema.extend({ DATABASE_URL: databaseUrlSchema });
const valid = {
  NODE_ENV: "test",
  PORT: "3102",
  INTERNAL_JWT_SECRET: "0123456789abcdef",
  DATABASE_URL: "postgres://localhost/x",
};

describe("parseEnv", () => {
  let stderr: MockInstance<typeof console.error>;
  beforeEach(() => {
    stderr = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => stderr.mockRestore());

  function parseInvalid(source: Record<string, string | undefined>) {
    const exit = vi.fn((_code: number): never => {
      throw new Error("exit");
    });
    expect(() => parseEnv(schema, { source, exit })).toThrow("exit");
    expect(exit.mock.calls).toEqual([[1]]);
    return stderr.mock.calls.flat().join("\n");
  }

  it("returns typed values", () => {
    const env = parseEnv(schema, { source: valid });
    expect(env).toEqual({ ...valid, PORT: 3102 });
    expect(stderr).not.toHaveBeenCalled();
  });

  it("names every bad variable without printing its value", () => {
    const output = parseInvalid({
      ...valid,
      PORT: undefined,
      NODE_ENV: SENTINEL,
      DATABASE_URL: SENTINEL,
    });
    expect(output).toContain("PORT (missing)");
    expect(output).toContain("NODE_ENV (invalid)");
    expect(output).toContain("DATABASE_URL (invalid)");
    expect(output).not.toContain(SENTINEL);
  });

  it("has no default for NODE_ENV", () => {
    expect(parseInvalid({ ...valid, NODE_ENV: undefined })).toContain("NODE_ENV (missing)");
  });

  it("rejects a short INTERNAL_JWT_SECRET", () => {
    const output = parseInvalid({ ...valid, INTERNAL_JWT_SECRET: "too-short" });
    expect(output).toContain("INTERNAL_JWT_SECRET (invalid)");
    expect(output).not.toContain("too-short");
  });
});
