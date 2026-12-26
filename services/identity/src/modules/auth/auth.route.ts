// identity/auth route - docs/04-api-design.md
import { createRoute } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetMeResponseSchema,
  LoginBodySchema,
  LoginResponseSchema,
  UserRoleSchema,
} from "@mendwell/contracts";
import { createRouter, requireRole } from "@mendwell/service-kit";
import { deleteCookie, setCookie } from "hono/cookie";
import { env } from "../../env";
import { getMe, login, SESSION_SECONDS } from "./auth.service";

const SESSION_COOKIE = "mw_session";

const loginRoute = createRoute({
  method: "post",
  path: "/auth/login",
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: LoginBodySchema } },
    },
  },
  responses: {
    200: {
      description: "The user, with the session cookie / เข้าสู่ระบบสำเร็จ",
      content: { "application/json": { schema: LoginResponseSchema } },
    },
    401: {
      description: "Wrong email or password / อีเมลหรือรหัสผ่านไม่ถูกต้อง",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

const logoutRoute = createRoute({
  method: "post",
  path: "/auth/logout",
  responses: {
    204: { description: "The session cookie is cleared / ออกจากระบบสำเร็จ" },
  },
});

const getMeRoute = createRoute({
  method: "get",
  path: "/auth/me",
  responses: {
    200: {
      description: "The current user / ผู้ใช้ปัจจุบัน",
      content: { "application/json": { schema: GetMeResponseSchema } },
    },
    403: {
      description: "Account is deactivated / บัญชีนี้ถูกปิดใช้งาน",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

export const authRouter = createRouter();
authRouter.use("/auth/login", requireRole("PUBLIC"));
authRouter.use("/auth/logout", requireRole(...UserRoleSchema.options));
authRouter.use("/auth/me", requireRole(...UserRoleSchema.options));

authRouter.openapi(loginRoute, async (c) => {
  const { user, token } = await login(c.req.valid("json"));
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return c.json(user, 200);
});

authRouter.openapi(logoutRoute, (c) => {
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
  return c.body(null, 204);
});

authRouter.openapi(getMeRoute, async (c) => {
  return c.json(await getMe(c.var.internal.sub), 200);
});
