// createApp(): the same request id, log, errors, /health, API docs and auth for every service
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import type { MiddlewareHandler } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ServiceName } from "./constants";
import { AppError, toErrorEnvelope, validationHook } from "./errors";
import { getHealth, HealthResponseSchema } from "./health";
import { type InternalClaims, internalAuth } from "./internal-auth";
import { accessLog } from "./logger";
import { requestId } from "./request-id";

export type AppEnv = { Variables: { requestId: string; internal: InternalClaims } };

export type CreateAppOptions = {
  service: ServiceName;
  /** When given, /health reports `db`. */
  checkDb?: () => Promise<void>;
  /** When given, every path except `healthPaths` and the API docs requires an internal JWT. */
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
    app.openapi(healthRoute(path), async (c) => {
      const { status, body } = await getHealth({ service, checkDb, timeoutMs: healthTimeoutMs });
      return c.json(body, status);
    });
  }

  addDocs(app, service);

  // Registered after /health and the docs, so those stay open and every later route is protected.
  if (internalJwtSecret) {
    app.use(internalAuth({ secret: internalJwtSecret, allowedIssuers }));
  }

  return app;
}

const healthResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: HealthResponseSchema } },
});

const healthRoute = (path: string) =>
  createRoute({
    method: "get",
    path,
    tags: ["health"],
    summary: "Health of this service",
    responses: {
      200: healthResponse("The service works"),
      503: healthResponse("The database does not answer"),
    },
  });

/** GET /openapi.json and GET /docs, for developers only: both answer 404 in production. */
function addDocs(app: OpenAPIHono<AppEnv>, service: ServiceName): void {
  if (process.env.NODE_ENV === "production") {
    // Without these, internalAuth would answer 401 and not 404.
    const notFound = () => {
      throw new AppError("NOT_FOUND", "Not found");
    };
    app.get("/openapi.json", notFound);
    app.get("/docs", notFound);
    return;
  }

  // Built on every request, so it contains the routes that are mounted after createApp().
  app.doc31("/openapi.json", { openapi: "3.1.0", info: { title: service, version: "0.1.0" } });
  app.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: `${service} API`,
      // All three are features that contact scalar.com.
      telemetry: false,
      showDeveloperTools: "never",
      agent: { disabled: true },
    }),
  );
}

/** Use this instead of `new OpenAPIHono()` for the routes of a module. */
export function createRouter(): OpenAPIHono<AppEnv> {
  return new OpenAPIHono<AppEnv>({ defaultHook: validationHook });
}
