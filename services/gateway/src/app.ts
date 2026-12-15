// The app without a port, so tests can call app.request(). index.ts opens the port.
import { createApp } from "@mendwell/service-kit";
import { type Env, env } from "./env";
import { createDevAuthRouter, requireDevSession } from "./routes/dev-auth.route";
import { createHealthAllRouter } from "./routes/health-all.route";
import { API_PREFIX, createProxyRouter } from "./routes/proxy.route";

export function createGatewayApp(options: {
  env: Env;
  /** Tests pass a fake upstream. */
  fetch?: typeof fetch;
  log?: (line: string) => void;
}) {
  const { env, fetch = globalThis.fetch, log } = options;

  // No internalJwtSecret: the gateway issues internal JWTs, it does not receive them.
  // Request ids from outside are replaced because callers here are not trusted.
  const app = createApp({
    service: "gateway",
    trustIncomingRequestId: false,
    healthPaths: ["/health", `${API_PREFIX}/health`],
    log,
  });

  app.route(API_PREFIX, createHealthAllRouter({ env, fetch }));

  // Before the proxy, so these answer instead of identity. Not registered at all in production.
  if (env.NODE_ENV !== "production") {
    app.route(API_PREFIX, createDevAuthRouter(env.JWT_SECRET));
  }

  app.route(
    API_PREFIX,
    createProxyRouter({ env, requireSession: requireDevSession(env.JWT_SECRET), fetch }),
  );

  return app;
}

export const app = createGatewayApp({ env });
