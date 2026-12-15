// Access log: one JSON line per request. It prints the route pattern and never the real path,
// because paths can contain a public_token (ADR-0008).
import { DrizzleQueryError } from "drizzle-orm";
import type { Context, MiddlewareHandler } from "hono";
import { matchedRoutes } from "hono/route";
import { DatabaseError } from "pg";
import type { AppEnv } from "./app-factory";
import type { ServiceName } from "./constants";

type AccessLogOptions = {
  service: ServiceName;
  healthPaths: string[];
  log: (line: string) => void;
};

const isCatchAll = (path: string) => path === "*" || path === "/*";

function routePattern(c: Context): string {
  const routes = matchedRoutes(c);
  // routeIndex is the handler that answered. When that was a global middleware (e.g. a 401),
  // the last specific route tells which endpoint was asked for.
  const answered = routes[c.req.routeIndex];
  if (answered && !isCatchAll(answered.path)) return answered.path;
  return routes.findLast((route) => !isCatchAll(route.path))?.path ?? "(unmatched)";
}

/** Messages of database errors contain query parameters (customer data), so only log the code. */
function describeError(err: Error): { name: string; message: string } {
  const dbError = err instanceof DrizzleQueryError ? err.cause : err;
  if (err instanceof DrizzleQueryError || err instanceof DatabaseError) {
    const code = dbError && "code" in dbError ? String(dbError.code) : "unknown";
    return { name: err.name, message: `Database error (code ${code})` };
  }
  return { name: err.name, message: err.message };
}

/** Stack frames only: the first lines of a stack repeat the message. */
function stackFrames(err: Error): string[] {
  return (err.stack ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("at "));
}

export function accessLog(options: AccessLogOptions): MiddlewareHandler<AppEnv> {
  const { service, healthPaths, log } = options;
  return async (c, next) => {
    const startedAt = performance.now();
    await next();

    const status = c.res.status;
    const route = routePattern(c);
    if (status === 200 && healthPaths.includes(route)) return;

    const failed = status >= 500;
    log(
      JSON.stringify({
        level: failed ? "error" : "info",
        msg: "request",
        service,
        requestId: c.var.requestId,
        method: c.req.method,
        route,
        status,
        durationMs: Math.round(performance.now() - startedAt),
        ...(failed && c.error
          ? {
              err: {
                ...describeError(c.error),
                ...(process.env.NODE_ENV === "production" ? {} : { stack: stackFrames(c.error) }),
              },
            }
          : {}),
      }),
    );
  };
}
