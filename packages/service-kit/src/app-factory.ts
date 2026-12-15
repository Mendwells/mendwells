// createApp(): the same request id, log, errors, /health and auth for every service
import { OpenAPIHono } from "@hono/zod-openapi";
import type { MiddlewareHandler } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ServiceName } from "./constants";
import { AppError, toErrorEnvelope, validationHook } from "./errors";
import { getHealth } from "./health";
import { type InternalClaims, internalAuth } from "./internal-auth";
import { accessLog } from "./logger";
import { requestId } from "./request-id";

export type AppEnv = { Variables: { requestId: string; internal: InternalClaims } };

export type CreateAppOptions = {
  service: ServiceName;
  /** When given, /health reports `db`. */
  checkDb?: () => Promise<void>;
  /** When given, every path except `healthPaths` requires an internal JWT. */
  internalJwtSecret?: string;
  /** Default: any issuer. Routes narrow it down with requireIssuer(). */
  allowedIssuers?: string[];
  /** Default true. The gateway passes false because its callers are outside. */
  trustIncomingRequestId?: boolean;
  healthPaths?: string[];
  healthTimeoutMs?: number;
  log?: (line: string) => void;
};

/** Hono only hands Error instances to onError, so `throw "text"` is wrapped first. */
const wrapNonErrors: MiddlewareHandler = async (_c, next) => {
  try {
    await next();
  } catch (thrown) {
    throw thrown instanceof Error ? thrown : new Error("A non-Error value was thrown");
  }
};

export function createApp(options: CreateAppOptions): OpenAPIHono<AppEnv> {
  const {
    service,
    checkDb,
    internalJwtSecret,
    allowedIssuers,
    trustIncomingRequestId = true,
    healthPaths = ["/health"],
    healthTimeoutMs = 2000,
    log = console.log,
  } = options;

  const app = createRouter();

  // The order matters: everything below runs inside the request id and the access log.
  app.use(requestId({ trustIncoming: trustIncomingRequestId }));
  app.use(accessLog({ service, healthPaths, log }));
  app.use(wrapNonErrors);

  app.onError((err, c) => {
    const { status, body } = toErrorEnvelope(err, c.var.requestId);
    return c.json(body, status as ContentfulStatusCode);
  });
  app.notFound(() => {
    throw new AppError("NOT_FOUND", "Not found");
  });

  for (const path of healthPaths) {
    app.get(path, async (c) => {
      const { status, body } = await getHealth({ service, checkDb, timeoutMs: healthTimeoutMs });
      return c.json(body, status);
    });
  }

  // Registered after /health, so /health stays open and every later route is protected.
  if (internalJwtSecret) {
    app.use(internalAuth({ secret: internalJwtSecret, allowedIssuers }));
  }

  return app;
}

/** Use this instead of `new OpenAPIHono()` for the routes of a module. */
export function createRouter(): OpenAPIHono<AppEnv> {
  return new OpenAPIHono<AppEnv>({ defaultHook: validationHook });
}
