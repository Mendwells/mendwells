import { ERROR_HTTP_STATUS, ErrorCodeSchema, ErrorEnvelopeSchema } from "@mendwell/contracts";
import { HTTPException } from "hono/http-exception";
import { describe, expect, it } from "vitest";
import { AppError, isAppError, toErrorEnvelope } from "../src/index";

describe("AppError", () => {
  it.each(ErrorCodeSchema.options)("%s gets its status from contracts", (code) => {
    const error = new AppError(code, "message");
    expect(error.status).toBe(ERROR_HTTP_STATUS[code]);
    expect(isAppError(error)).toBe(true);
    const { status, body } = toErrorEnvelope(error, "rid-1");
    expect(status).toBe(ERROR_HTTP_STATUS[code]);
    expect(ErrorEnvelopeSchema.parse(body).error).toEqual({
      code,
      message: "message",
      requestId: "rid-1",
    });
  });

  it("keeps details in the envelope and the cause out of it", () => {
    const error = new AppError("INSUFFICIENT_STOCK", "Not enough", {
      details: { partId: "p1" },
      cause: new Error("secret-detail"),
    });
    const { body } = toErrorEnvelope(error, "rid-1");
    expect(body.error.details).toEqual({ partId: "p1" });
    expect(JSON.stringify(body)).not.toContain("secret-detail");
  });
});

describe("toErrorEnvelope", () => {
  it.each([
    [400, 400, "VALIDATION_ERROR"],
    [401, 401, "UNAUTHENTICATED"],
    [403, 403, "FORBIDDEN"],
    [404, 404, "NOT_FOUND"],
    [413, 400, "VALIDATION_ERROR"],
    [415, 400, "VALIDATION_ERROR"],
    [422, 400, "VALIDATION_ERROR"],
    [429, 429, "RATE_LIMITED"],
    [418, 500, "INTERNAL_ERROR"],
  ] as const)("maps HTTPException %i to %i %s", (from, status, code) => {
    const result = toErrorEnvelope(new HTTPException(from, { message: "secret-detail" }), "rid-1");
    expect(result.status).toBe(status);
    expect(ErrorEnvelopeSchema.parse(result.body).error.code).toBe(code);
    expect(JSON.stringify(result.body)).not.toContain("secret-detail");
  });

  it.each([
    ["Error", new Error("secret-detail")],
    ["string", "secret-detail"],
    ["undefined", undefined],
  ])("hides an unknown %s behind a fixed 500", (_name, thrown) => {
    const { status, body } = toErrorEnvelope(thrown, "rid-1");
    expect(status).toBe(500);
    expect(ErrorEnvelopeSchema.parse(body)).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Internal server error", requestId: "rid-1" },
    });
  });
});
