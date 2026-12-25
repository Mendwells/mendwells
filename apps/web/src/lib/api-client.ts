// Typed API client for browser requests through the Next.js /api/* rewrite - docs/adr/0002-api-contract.md
import { type ErrorCode, ErrorEnvelopeSchema } from "@mendwell/contracts";

const API_PREFIX = "/api/v1";

export type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** Every Zod schema fits, so web does not need zod itself. */
export type Schema<T> = {
  parse(value: unknown): T;
};

export type RequestOptions = {
  /** Query string parameters; entries with value `undefined` are omitted. */
  query?: Record<string, string | number | boolean | undefined>;
  /** JSON-serializable request body. */
  body?: unknown;
  signal?: AbortSignal;
};

export type ApiErrorCode = ErrorCode | "NETWORK_ERROR" | "INVALID_RESPONSE";

export class ApiError extends Error {
  /** HTTP status code, or 0 when no response was received (network failure). */
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;
  readonly requestId?: string;

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    options?: { details?: unknown; requestId?: string; cause?: unknown },
  ) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = options?.details;
    this.requestId = options?.requestId;
  }
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = `${API_PREFIX}${normalizedPath}`;
  if (!query) return base;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  const search = params.toString();
  if (!search) return base;
  return base.includes("?") ? `${base}&${search}` : `${base}?${search}`;
}

/**
 * Send a request to `/api/v1` + `path` on the same origin and validate the response with `schema`.
 * Does not retry and does not redirect on 401; callers handle `ApiError` directly.
 */
export function apiRequest<T>(
  method: Method,
  path: string,
  schema: Schema<T>,
  options?: RequestOptions,
): Promise<T>;
/** Send a request that expects no response body (e.g. 204 No Content). */
export function apiRequest(
  method: Method,
  path: string,
  schema: null,
  options?: RequestOptions,
): Promise<void>;
export async function apiRequest<T>(
  method: Method,
  path: string,
  schema: Schema<T> | null,
  options?: RequestOptions,
): Promise<T | undefined> {
  const url = buildUrl(path, options?.query);
  const headers = new Headers({ Accept: "application/json" });
  const init: RequestInit = {
    method,
    headers,
    signal: options?.signal,
  };

  if (options?.body !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err) {
    throw new ApiError(0, "NETWORK_ERROR", "Unable to reach the server", { cause: err });
  }

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch (err) {
      throw new ApiError(
        response.status,
        "INVALID_RESPONSE",
        `Request failed with status ${response.status}`,
        { cause: err },
      );
    }

    const parsed = ErrorEnvelopeSchema.safeParse(errorBody);
    if (parsed.success) {
      const { code, message, details, requestId } = parsed.data.error;
      throw new ApiError(response.status, code, message, { details, requestId });
    }

    throw new ApiError(
      response.status,
      "INVALID_RESPONSE",
      `Request failed with status ${response.status}`,
    );
  }

  if (schema === null) {
    return undefined;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (err) {
    throw new ApiError(response.status, "INVALID_RESPONSE", "Response body is not valid JSON", {
      cause: err,
    });
  }

  try {
    return schema.parse(payload);
  } catch (err) {
    throw new ApiError(
      response.status,
      "INVALID_RESPONSE",
      "Response did not match the expected schema",
      { cause: err },
    );
  }
}
