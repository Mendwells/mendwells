// TODO(S1-04): delete together with src/routes/dev-auth.route.ts
import { verifyInternalJwt } from "@mendwell/service-kit";
import { describe, expect, it } from "vitest";
import { createGatewayApp } from "../../src/app";
import { type Env, env } from "../../src/env";

function setup(overrides: Partial<Env> = {}) {
  const calls: Request[] = [];
  const app = createGatewayApp({
    env: { ...env, ...overrides },
    log: () => {},
    fetch: async (input, init) => {
      calls.push(new Request(input, init));
      return Response.json({ from: "upstream" });
    },
  });
  const login = (body: unknown) =>
    app.request("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  return { app, calls, login };
}

const cookieOf = (res: Response) => res.headers.getSetCookie()[0]?.split(";")[0] ?? "";

describe("outside production", () => {
  it.each([
    ["admin@example.test", "ADMIN"],
    ["staff@example.test", "STAFF"],
    ["TECH@example.test", "TECHNICIAN"],
  ])("logs in %s as %s, remembers and forgets the user", async (email, role) => {
    const { app, calls, login } = setup();
    const res = await login({ email, password: "anything" });
    expect(res.status).toBe(200);
    const user = (await res.json()) as { id: string };
    expect(user).toEqual({
      id: expect.any(String),
      name: expect.any(String),
      email: email.toLowerCase(),
      role,
    });

    const [setCookie = ""] = res.headers.getSetCookie();
    expect(setCookie).toMatch(/^mw_session=/);
    expect(setCookie.split("; ").slice(1).sort()).toEqual([
      "HttpOnly",
      "Max-Age=28800",
      "Path=/",
      "SameSite=Lax",
    ]);

    const headers = { Cookie: cookieOf(res) };
    const me = await app.request("/api/v1/auth/me", { headers });
    expect(await me.json()).toEqual(user);
    expect(calls).toEqual([]); // identity is not needed yet

    const proxied = await app.request("/api/v1/tickets", { headers });
    expect(await proxied.json()).toEqual({ from: "upstream" });
    const token = calls[0]?.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    expect(await verifyInternalJwt(token, env.INTERNAL_JWT_SECRET)).toMatchObject({
      sub: user.id,
      role,
    });

    const logout = await app.request("/api/v1/auth/logout", { method: "POST", headers });
    expect(logout.status).toBe(204);
    expect(logout.headers.getSetCookie()[0]).toMatch(/^mw_session=; Max-Age=0; Path=\//);
  });

  it("refuses unknown users and bad bodies without a cookie", async () => {
    const { login } = setup();
    const unknown = await login({ email: "nobody@example.test", password: "x" });
    expect(unknown.status).toBe(401);
    expect(unknown.headers.getSetCookie()).toEqual([]);
    expect((await login({ email: "admin@example.test", password: "" })).status).toBe(400);
    expect((await login({ email: "not an email", password: "x" })).status).toBe(400);
  });

  it("refuses /auth/me without a valid cookie", async () => {
    const { app } = setup();
    expect((await app.request("/api/v1/auth/me")).status).toBe(401);
    const headers = { Cookie: "mw_session=garbage" };
    expect((await app.request("/api/v1/auth/me", { headers })).status).toBe(401);
  });

  it("logs out without a session", async () => {
    const { app } = setup();
    expect((await app.request("/api/v1/auth/logout", { method: "POST" })).status).toBe(204);
  });
});

describe("in production", () => {
  it("leaves login to identity", async () => {
    const { calls, login } = setup({ NODE_ENV: "production" });
    const res = await login({ email: "admin@example.test", password: "anything" });
    expect(await res.json()).toEqual({ from: "upstream" });
    expect(res.headers.getSetCookie()).toEqual([]);
    expect(calls.map(({ url }) => url)).toEqual(["http://identity.test/auth/login"]);
  });

  it("requires a session for the rest of /auth", async () => {
    const { app, calls } = setup({ NODE_ENV: "production" });
    expect((await app.request("/api/v1/auth/me")).status).toBe(401);
    expect((await app.request("/api/v1/auth/logout", { method: "POST" })).status).toBe(401);
    expect(calls).toEqual([]);
  });
});
