// AppError and the mapping of every error to the envelope - docs/04-api-design.md section 7
import type { Hook } from "@hono/zod-openapi";
import { ERROR_HTTP_STATUS, type ErrorCode, type ErrorEnvelope } from "@mendwell/contracts";
import { HTTPException } from "hono/http-exception";

/** Throw this from any handler. The HTTP status always follows from the code. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, options?: { details?: unknown; cause?: unknown }) {
    super(message, options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = "AppError";
    this.code = code;
    this.status = ERROR_HTTP_STATUS[code];
    this.details = options?.details;
  }
}

export function isAppError(e: unknown): e is AppError {
  return e instanceof AppError;
}

function fromHttpException(err: HTTPException): AppError | undefined {
  switch (err.status) {
    case 400:
      return new AppError("VALIDATION_ERROR", "Malformed request", {
        details: { reason: "malformed_request" },
      });
    case 413:
      return new AppError("VALIDATION_ERROR", "Request body is too large", {
        details: { reason: "payload_too_large" },
      });
    case 415:
      return new AppError("VALIDATION_ERROR", "Unsupported Content-Type", {
        details: { reason: "unsupported_media_type" },
      });
    case 422:
      return new AppError("VALIDATION_ERROR", "Request could not be processed", {
        details: { reason: "unprocessable" },
      });
    case 401:
      return new AppError("UNAUTHENTICATED", "Authentication required");
    case 403:
      return new AppError("FORBIDDEN", "Not allowed");
    case 404:
      return new AppError("NOT_FOUND", "Not found");
    case 429:
      return new AppError("RATE_LIMITED", "Too many requests");
    default:
      return undefined;
  }
}

/** Unknown errors become a fixed 500 message so nothing internal reaches the response. */
export function toErrorEnvelope(
  err: unknown,
  requestId: string,
): { status: number; body: ErrorEnvelope } {
  const known = err instanceof HTTPException ? fromHttpException(err) : err;
  const appError = isAppError(known)
    ? known
    : new AppError("INTERNAL_ERROR", "Internal server error");

  return {
    status: appError.status,
    body: {
      error: {
        code: appError.code,
        message: appError.message,
        ...(appError.details === undefined ? {} : { details: appError.details }),
        requestId,
      },
    },
  };
}

/**
 * `defaultHook` of every app and router: turns Zod errors into 400 VALIDATION_ERROR.
 * Reports where and why, never the value that was sent.
 */
// biome-ignore lint/suspicious/noExplicitAny: the hook must fit routes of any input, env and path
export const validationHook: Hook<any, any, any, any> = (result) => {
  if (result.success) return;
  throw new AppError("VALIDATION_ERROR", "Request validation failed", {
    details: result.error.issues.map((issue) => ({
      in: result.target,
      path: issue.path.map(String).join("."),
      message: issue.message,
    })),
  });
};
