// verify mw_session cookie, mint internal JWT - docs/04-api-design.md
import { UserRoleSchema } from "@mendwell/contracts";
import { type AppEnv, AppError } from "@mendwell/service-kit";
import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { verify } from "hono/jwt";
import { z } from "zod";

const SESSION_COOKIE = "mw_session";

// `hono/jwt` accepts a token without `exp`, so it is required here.
const SessionSchema = z.object({ sub: z.string().min(1), role: UserRoleSchema, exp: z.int() });

async function readSession(token: string, secret: string) {
  try {
    return SessionSchema.parse(await verify(token, secret, "HS256"));
  } catch (cause) {
    throw new AppError("UNAUTHENTICATED", "Login required / กรุณาเข้าสู่ระบบ", { cause });
  }
}

export function requireSession(secret: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const { sub, role } = await readSession(getCookie(c, SESSION_COOKIE) ?? "", secret);
    c.set("internal", { iss: "gateway", sub, role, rid: c.var.requestId });
    await next();
  };
}
