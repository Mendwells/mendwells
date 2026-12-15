// Route table: path -> service, and the forwarder - docs/04-api-design.md section 2
import {
  type AppEnv,
  AppError,
  createRouter,
  REQUEST_ID_HEADER,
  requireRole,
  type ServiceName,
  signInternalJwt,
} from "@mendwell/service-kit";
import type { Context, MiddlewareHandler } from "hono";
import { proxy } from "hono/proxy";
import type { Env } from "../env";

export const API_PREFIX = "/api/v1";

type Upstream = Exclude<ServiceName, "gateway">;

export const upstreamUrls = (env: Env): Record<Upstream, string> => ({
  identity: env.IDENTITY_SERVICE_URL,
  customer: env.CUSTOMER_SERVICE_URL,
  repair: env.REPAIR_SERVICE_URL,
  inventory: env.INVENTORY_SERVICE_URL,
  media: env.MEDIA_SERVICE_URL,
});

type ProxyRoute = {
  paths: string[];
  service: Upstream;
  /** "public" routes always act as role PUBLIC, even when a session cookie is sent along. */
  access: "session" | "public";
};

/**
 * The first match wins, so specific paths come first. Anything else is a 404: /internal/* must
 * never be added here, /history and /public/tickets/:token are answered by the gateway itself.
 */
export const PROXY_ROUTES: readonly ProxyRoute[] = [
  { paths: ["/auth/login"], service: "identity", access: "public" },
  { paths: ["/auth/*", "/users/*"], service: "identity", access: "session" },
  { paths: ["/customers/*", "/devices/*"], service: "customer", access: "session" },
  { paths: ["/tickets/:id/attachments", "/attachments/*"], service: "media", access: "session" },
  { paths: ["/tickets/*", "/quotations/*"], service: "repair", access: "session" },
  { paths: ["/parts/*"], service: "inventory", access: "session" },
  {
    paths: [
      "/public/tickets/:token/quotation",
      "/public/tickets/:token/quotation/approve",
      "/public/tickets/:token/quotation/reject",
    ],
    service: "repair",
    access: "public",
  },
];

/**
 * repair calls other services itself (up to 9.3 s with retries), so it needs longer than they do.
 * media receives 5 MB photos, but has to answer before Next.js gives up at 30 s.
 */
const TIMEOUT_MS: Record<Upstream, number> = {
  identity: 3000,
  customer: 3000,
  inventory: 3000,
  repair: 10_000,
  media: 25_000,
};

const FORWARDED_HEADERS = ["Accept", "Accept-Language", "Content-Type"];

/** Identity of a visitor who is not logged in. */
const actAsPublic: MiddlewareHandler<AppEnv> = async (c, next) => {
  c.set("internal", { iss: "gateway", sub: "public", role: "PUBLIC", rid: c.var.requestId });
  await next();
};

function upstreamPath(c: Context): string {
  const { pathname, search } = new URL(c.req.url);
  // Hono matches the decoded path, so "/api/%76%31/x" gets here too. Cutting a prefix of another
  // length would corrupt the upstream URL, up to its port.
  if (!pathname.startsWith(`${API_PREFIX}/`)) throw new AppError("NOT_FOUND", "Not found");
  return pathname.slice(API_PREFIX.length) + search;
}

export function createProxyRouter(options: {
  env: Env;
  /** Must put the claims of the logged-in user in `c.var.internal`, or throw 401. */
  requireSession: MiddlewareHandler<AppEnv>;
  fetch: typeof fetch;
}) {
  const { env, requireSession } = options;
  const urls = upstreamUrls(env);

  const forward =
    ({ service, access }: ProxyRoute) =>
    async (c: Context<AppEnv>): Promise<Response> => {
      const url = urls[service].replace(/\/+$/, "") + upstreamPath(c);

      // Built from scratch: the caller's Cookie, Authorization and X-Request-Id stay here.
      const headers = new Headers();
      for (const name of FORWARDED_HEADERS) {
        const value = c.req.header(name);
        if (value !== undefined) headers.set(name, value);
      }
      const token = await signInternalJwt(c.var.internal, env.INTERNAL_JWT_SECRET);
      headers.set("Authorization", `Bearer ${token}`);
      headers.set(REQUEST_ID_HEADER, c.var.requestId);

      const signal = AbortSignal.timeout(TIMEOUT_MS[service]);
      let response: Response;
      try {
        response = await proxy(url, {
          method: c.req.method,
          headers,
          body: c.req.raw.body,
          duplex: "half",
          redirect: "manual",
          signal,
          customFetch: options.fetch,
        });
      } catch {
        throw new AppError("UPSTREAM_UNAVAILABLE", `${service} service is unavailable`, {
          details: { service, reason: signal.aborted ? "timeout" : "network" },
        });
      }

      // The session was fine, so the service refused our internal token. Passing the 401 on would
      // send a logged-in user back to the login page.
      if (response.status === 401 && access === "session") {
        await response.body?.cancel();
        throw new AppError("UPSTREAM_ERROR", `${service} service refused the gateway`, {
          details: { service, upstreamStatus: 401 },
        });
      }
      return response;
    };

  const router = createRouter();
  for (const route of PROXY_ROUTES) {
    for (const path of route.paths) {
      router.all(path, route.access === "session" ? requireSession : actAsPublic);
      if (route.service === "media") {
        // TODO(KumPong): let TECHNICIAN in after asking repair whether the ticket is theirs
        // (GET /internal/tickets/:id/summary) - docs/04-api-design.md section 2
        router.all(path, requireRole("ADMIN", "STAFF"));
      }
      router.all(path, forward(route));
    }
  }
  return router;
}
