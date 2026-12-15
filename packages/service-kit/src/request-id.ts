// X-Request-Id: one id per request, passed along every hop - docs/02-architecture.md section 9
import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "./app-factory";

export const REQUEST_ID_HEADER = "X-Request-Id";

// Incoming ids end up in logs, so anything unusual is replaced.
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;

export function requestId(options: { trustIncoming?: boolean } = {}): MiddlewareHandler<AppEnv> {
  const { trustIncoming = true } = options;
  return async (c, next) => {
    const incoming = trustIncoming ? c.req.header(REQUEST_ID_HEADER) : undefined;
    const id = incoming && REQUEST_ID_PATTERN.test(incoming) ? incoming : crypto.randomUUID();
    c.set("requestId", id);
    await next();
    // Set last, so it also covers error responses and handlers returning a raw Response.
    c.header(REQUEST_ID_HEADER, id);
  };
}
