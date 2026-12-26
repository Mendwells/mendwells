import { type InternalRole, signInternalJwt } from "@mendwell/service-kit";
import { hash } from "@node-rs/argon2";
import { sql } from "drizzle-orm";
import { verify } from "hono/jwt";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { app } from "../../src/app";
import { db, pool } from "../../src/db/index";
import { users } from "../../src/db/schema";
import { env } from "../../src/env";

const EMAIL = "user@example.test";
const PASSWORD = "test-1234";
const passwordHash = await hash(PASSWORD);

async function insertUser(overrides: Partial<typeof users.$inferInsert> = {}) {
  const [row] = await db
    .insert(users)
    .values({ name: "Test User", email: EMAIL, passwordHash, role: "STAFF", ...overrides })
    .returning();
  if (!row) throw new Error("User was not inserted");
  return row;
}

async function request(
  method: string,
  path: string,
  { sub = "public", role = "PUBLIC" as InternalRole, body = undefined as unknown } = {},
) {
  const token = await signInternalJwt(
    { iss: "gateway", sub, role, rid: "rid-1" },
    env.INTERNAL_JWT_SECRET,
  );
  return app.request(path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const login = (email = EMAIL, password = PASSWORD) =>
  request("POST", "/auth/login", { body: { email, password } });

beforeEach(() => db.execute(sql`TRUNCATE ${users} RESTART IDENTITY CASCADE`));
afterEach(() => {
  env.NODE_ENV = "test";
});
afterAll(() => pool.end());

describe("POST /auth/login", () => {
  it("returns the user and sets an 8 hour session cookie", async () => {
    const user = await insertUser();
    const res = await login("USER@example.test");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      id: user.id,
      name: "Test User",
      email: EMAIL,
      role: "STAFF",
    });

    const [cookie = "", ...attributes] = res.headers.getSetCookie()[0]?.split("; ") ?? [];
    expect(attributes.sort()).toEqual(["HttpOnly", "Max-Age=28800", "Path=/", "SameSite=Lax"]);

    const token = cookie.replace("mw_session=", "");
    const claims = await verify(token, env.JWT_SECRET, "HS256");
    expect(claims).toMatchObject({ sub: user.id, role: "STAFF" });
    expect(Number(claims.exp) - Number(claims.iat)).toBe(28800);
  });

  it("marks the cookie Secure in production", async () => {
    await insertUser();
    env.NODE_ENV = "production";
    expect((await login()).headers.getSetCookie()[0]).toContain("; Secure");
  });

  it("answers the same 401 for every reason, without a cookie", async () => {
    await insertUser();
    await insertUser({ email: "inactive@example.test", isActive: false });

    const messages = new Set<string>();
    for (const res of [
      await login("nobody@example.test"),
      await login(EMAIL, "wrong"),
      await login("inactive@example.test"),
    ]) {
      expect(res.status).toBe(401);
      expect(res.headers.getSetCookie()).toEqual([]);
      const { error } = (await res.json()) as { error: { code: string; message: string } };
      expect(error.code).toBe("UNAUTHENTICATED");
      messages.add(error.message);
    }
    expect(messages.size).toBe(1);
  });

  it("answers 400 for a bad body", async () => {
    expect((await login("not an email")).status).toBe(400);
    expect((await login(EMAIL, "")).status).toBe(400);
  });

  it("refuses every role except PUBLIC", async () => {
    const body = { email: EMAIL, password: PASSWORD };
    expect((await request("POST", "/auth/login", { role: "STAFF", body })).status).toBe(403);
  });
});

describe("GET /auth/me", () => {
  it.each(["ADMIN", "STAFF", "TECHNICIAN"] as const)("returns the current %s", async (role) => {
    const { id } = await insertUser({ role });
    const res = await request("GET", "/auth/me", { sub: id, role });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id, name: "Test User", email: EMAIL, role });
  });

  it("answers 403, not 401, when the user was deactivated", async () => {
    const { id } = await insertUser({ isActive: false });
    const res = await request("GET", "/auth/me", { sub: id, role: "STAFF" });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("refuses PUBLIC", async () => {
    expect((await request("GET", "/auth/me")).status).toBe(403);
  });
});

describe("POST /auth/logout", () => {
  it("clears the cookie, also for a deactivated user", async () => {
    const { id } = await insertUser({ isActive: false });
    const res = await request("POST", "/auth/logout", { sub: id, role: "STAFF" });
    expect(res.status).toBe(204);
    expect(res.headers.getSetCookie()[0]).toMatch(/^mw_session=; Max-Age=0; Path=\//);
  });

  it("refuses PUBLIC", async () => {
    expect((await request("POST", "/auth/logout")).status).toBe(403);
  });
});
