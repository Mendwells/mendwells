// Calls another service: timeout, bounded retry, internal JWT, error mapping
// - docs/04-api-design.md sections 7 and 8
import { type ErrorCode, ErrorEnvelopeSchema } from "@mendwell/contracts";
import type { ZodType, z } from "zod";
import { DEFAULT_UPSTREAM_TIMEOUT_MS, MAX_UPSTREAM_RETRIES, type ServiceName } from "./constants";
import { AppError } from "./errors";
import { type InternalRole, signInternalJwt } from "./internal-auth";
import { REQUEST_ID_HEADER } from "./request-id";

export type ServiceClientOptions = {
  /** The service being called. Reported as `details.service`. */
  service: ServiceName;
  /** The service making the call. Becomes `iss` and `sub`. */
  caller: ServiceName;
  baseUrl: string;
  /** INTERNAL_JWT_SECRET */
  secret: string;
  /** Per attempt, default 3000. */
  timeoutMs?: number;
  /** Doubles after every retry, default 100. */
  retryDelayMs?: number;
  fetch?: typeof fetch;
};

export type CallOptions<S extends ZodType> = {
  schema: S;
  requestId: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  /** POST is retried only when this is true. GET is always retried. */
  idempotent?: boolean;
  timeoutMs?: number;
  /** Default: `{ sub: caller, role: "SYSTEM" }` */
  as?: { sub: string; role: InternalRole };
};

export interface ServiceClient {
  get<S extends ZodType>(path: string, o: CallOptions<S>): Promise<z.output<S>>;
  post<S extends ZodType>(path: string, o: CallOptions<S>): Promise<z.output<S>>;
}

/**
 * Codes the caller can act on, so they keep their meaning. Anything else (e.g. 403 because of a
 * wrong secret) is a fault between services and must not look like the user's own mistake.
 */
const DOMAIN_CODES: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  "NOT_FOUND",
  "INVALID_TRANSITION",
  "INSUFFICIENT_STOCK",
  "PHONE_EXISTS",
  "QUOTATION_NOT_EDITABLE",
]);

type Attempt<T> = { ok: true; value: T } | { ok: false; error: AppError; retryable: boolean };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const NOT_JSON = Symbol("not JSON");

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return NOT_JSON;
  }
}

export function createServiceClient(options: ServiceClientOptions): ServiceClient {
  const { service, caller, secret, retryDelayMs = 100 } = options;
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const doFetch = options.fetch ?? globalThis.fetch;

  const upstreamError = (details: Record<string, unknown>) =>
    new AppError("UPSTREAM_ERROR", `${service} service returned an unexpected response`, {
      details: { service, ...details },
    });

  function buildUrl(path: string, query: CallOptions<ZodType>["query"] = {}): string {
    // Without the slash, "http://customer" + "@other-host" would point to another host.
    if (!path.startsWith("/")) throw new TypeError("Service client paths must start with /");
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) params.set(key, String(value));
    }
    const search = params.toString();
    return `${baseUrl}${path}${search ? `?${search}` : ""}`;
  }

  async function attempt<S extends ZodType>(
    method: "GET" | "POST",
    url: string,
    o: CallOptions<S>,
  ): Promise<Attempt<z.output<S>>> {
    const { sub, role } = o.as ?? { sub: caller, role: "SYSTEM" };
    const token = await signInternalJwt({ iss: caller, sub, role, rid: o.requestId }, secret);
    const hasBody = method === "POST" && o.body !== undefined;
    const signal = AbortSignal.timeout(
      o.timeoutMs ?? options.timeoutMs ?? DEFAULT_UPSTREAM_TIMEOUT_MS,
    );

    let response: Response;
    let text: string;
    try {
      response = await doFetch(url, {
        method,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          [REQUEST_ID_HEADER]: o.requestId,
          ...(hasBody ? { "Content-Type": "application/json" } : {}),
        },
        body: hasBody ? JSON.stringify(o.body) : undefined,
        redirect: "error",
        signal,
      });
      text = await response.text(); // inside the timeout too: a body can also hang
    } catch {
      const reason = signal.aborted ? "timeout" : "network";
      return {
        ok: false,
        retryable: true,
        error: new AppError("UPSTREAM_UNAVAILABLE", `${service} service is unavailable`, {
          details: { service, reason },
        }),
      };
    }

    const json = parseJson(text);

    if (response.ok) {
      const parsed = json === NOT_JSON ? undefined : await o.schema.safeParseAsync(json);
      return parsed?.success
        ? { ok: true, value: parsed.data }
        : { ok: false, retryable: false, error: upstreamError({ reason: "invalid_response" }) };
    }

    const upstreamStatus = response.status;
    if (upstreamStatus >= 500) {
      return { ok: false, retryable: true, error: upstreamError({ upstreamStatus }) };
    }

    const envelope = ErrorEnvelopeSchema.safeParse(json);
    if (!envelope.success) {
      return { ok: false, retryable: false, error: upstreamError({ upstreamStatus }) };
    }
    const { code, message, details } = envelope.data.error;
    const isDomainError =
      (upstreamStatus === 404 || upstreamStatus === 409) && DOMAIN_CODES.has(code);
    return {
      ok: false,
      retryable: false,
      error: isDomainError
        ? new AppError(code, message, { details })
        : upstreamError({ upstreamStatus, upstreamCode: code }),
    };
  }

  async function call<S extends ZodType>(
    method: "GET" | "POST",
    path: string,
    o: CallOptions<S>,
  ): Promise<z.output<S>> {
    const url = buildUrl(path, o.query);
    const maxRetries = method === "GET" || o.idempotent ? MAX_UPSTREAM_RETRIES : 0;

    for (let retry = 0; ; retry++) {
      const result = await attempt(method, url, o);
      if (result.ok) return result.value;
      if (!result.retryable || retry >= maxRetries) throw result.error;
      await wait(retryDelayMs * 2 ** retry);
    }
  }

  return {
    get: (path, o) => call("GET", path, o),
    post: (path, o) => call("POST", path, o),
  };
}
