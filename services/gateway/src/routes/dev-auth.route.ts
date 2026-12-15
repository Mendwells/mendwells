// TODO(S1-04): delete this file. identity answers /auth/* and session.middleware.ts checks the
// cookie from then on.
import { createRoute, z } from "@hono/zod-openapi";
import { type UserRole, UserRoleSchema } from "@mendwell/contracts";
import { type AppEnv, AppError, createRouter } from "@mendwell/service-kit";
import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";

const SESSION_COOKIE = "mw_session";
const SESSION_SECONDS = 8 * 60 * 60;

/** Temporary shape: S1-01 decides the real one in contracts. */
type DevUser = { id: string; name: string; email: string; role: UserRole };

const DEV_USERS: readonly DevUser[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Dev Admin",
    email: "admin@example.test",
    role: "ADMIN",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "Dev Staff",
    email: "staff@example.test",
    role: "STAFF",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "Dev Technician",
    email: "tech@example.test",
    role: "TECHNICIAN",
  },
];

// `hono/jwt` accepts a token without `exp`, so it is required here.
const SessionSchema = z.object({ sub: z.string().min(1), role: UserRoleSchema, exp: z.int() });

async function readSession(c: Context, secret: string) {
  try {
    const payload = await verify(getCookie(c, SESSION_COOKIE) ?? "", secret, "HS256");
    return SessionSchema.parse(payload);
  } catch {
    throw new AppError("UNAUTHENTICATED", "Login required");
  }
}

/** Runs in every environment, unlike the routes below. */
export function requireDevSession(secret: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const { sub, role } = await readSession(c, secret);
    c.set("internal", { iss: "gateway", sub, role, rid: c.var.requestId });
    await next();
  };
}

const loginRoute = createRoute({
  method: "post",
  path: "/auth/login",
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: z.object({ email: z.email(), password: z.string().min(1) }) },
      },
    },
  },
  responses: { 200: { description: "The user, with the session cookie" } },
});

/** Accepts any password, so this must never be mounted in production. */
export function createDevAuthRouter(secret: string) {
  const router = createRouter();

  router.openapi(loginRoute, async (c) => {
    const { email } = c.req.valid("json");
    const user = DEV_USERS.find((candidate) => candidate.email === email.toLowerCase());
    if (!user) throw new AppError("UNAUTHENTICATED", "Wrong email or password");

    const iat = Math.floor(Date.now() / 1000);
    const claims = { sub: user.id, role: user.role, iat, exp: iat + SESSION_SECONDS };
    // The real cookie also needs Secure in production - docs/04-api-design.md section 1
    setCookie(c, SESSION_COOKIE, await sign(claims, secret, "HS256"), {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: SESSION_SECONDS,
    });
    return c.json(user, 200);
  });

  router.get("/auth/me", async (c) => {
    const { sub } = await readSession(c, secret);
    const user = DEV_USERS.find((candidate) => candidate.id === sub);
    if (!user) throw new AppError("UNAUTHENTICATED", "Login required");
    return c.json(user, 200);
  });

  router.post("/auth/logout", (c) => {
    deleteCookie(c, SESSION_COOKIE, { path: "/" });
    return c.body(null, 204);
  });

  return router;
}
