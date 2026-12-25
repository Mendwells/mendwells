import type { CreateUserBody, ListUsersResponse, User } from "@mendwell/contracts";
import { type InternalRole, signInternalJwt } from "@mendwell/service-kit";
import { verify } from "@node-rs/argon2";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../../src/app";
import { db, pool } from "../../src/db/index";
import { users } from "../../src/db/schema";
import { env } from "../../src/env";

const UNKNOWN_ID = "00000000-0000-4000-8000-000000000099";

const makeUser = (overrides: Partial<CreateUserBody> = {}): CreateUserBody => ({
  name: "Test User",
  email: "user@example.test",
  password: "test-1234",
  role: "STAFF",
  ...overrides,
});

async function request(method: string, path: string, body?: unknown, role: InternalRole = "ADMIN") {
  const token = await signInternalJwt(
    { iss: "gateway", sub: "user-1", role, rid: "rid-1" },
    env.INTERNAL_JWT_SECRET,
  );
  return app.request(path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function createdUser(overrides: Partial<CreateUserBody> = {}) {
  const res = await request("POST", "/users", makeUser(overrides));
  expect(res.status).toBe(201);
  return (await res.json()) as User;
}

async function storedUser(id: string) {
  const [row] = await db.select().from(users).where(eq(users.id, id));
  if (!row) throw new Error("User is not in the database");
  return row;
}

beforeEach(() => db.execute(sql`TRUNCATE ${users} RESTART IDENTITY CASCADE`));
afterAll(() => pool.end());

describe("authorization", () => {
  it.each(["STAFF", "TECHNICIAN", "PUBLIC", "SYSTEM"] as const)("refuses %s", async (role) => {
    expect((await request("GET", "/users", undefined, role)).status).toBe(403);
    expect((await request("POST", "/users", makeUser(), role)).status).toBe(403);
    const patch = await request("PATCH", `/users/${UNKNOWN_ID}`, { isActive: false }, role);
    expect(patch.status).toBe(403);
  });
});

describe("POST /users", () => {
  it("stores a lowercase email and a hash, and never returns the password", async () => {
    const user = await createdUser({ email: "New@Example.test" });
    expect(user).toMatchObject({ email: "new@example.test", role: "STAFF", isActive: true });
    expect(JSON.stringify(user)).not.toMatch(/password/i);

    const { passwordHash } = await storedUser(user.id);
    expect(passwordHash).toMatch(/^\$argon2id\$/);
    expect(await verify(passwordHash, "test-1234")).toBe(true);
  });

  it("answers 409 when the email is taken", async () => {
    await createdUser();
    const res = await request("POST", "/users", makeUser({ email: "USER@example.test" }));
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ error: { code: "EMAIL_EXISTS" } });
  });

  it("answers 400 when the password is too short", async () => {
    expect((await request("POST", "/users", makeUser({ password: "123" }))).status).toBe(400);
  });
});

describe("GET /users", () => {
  it("returns one page and the total", async () => {
    await createdUser({ email: "a@example.test" });
    await createdUser({ email: "b@example.test" });
    await createdUser({ email: "c@example.test" });

    const res = await request("GET", "/users?page=2&pageSize=2");
    const body = (await res.json()) as ListUsersResponse;
    expect(body).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(body.data).toHaveLength(1);
    expect(JSON.stringify(body)).not.toMatch(/password/i);
  });
});

describe("PATCH /users/:id", () => {
  it("deactivates only the given user and keeps the password", async () => {
    const user = await createdUser();
    const other = await createdUser({ email: "other@example.test" });
    const before = await storedUser(user.id);

    const res = await request("PATCH", `/users/${user.id}`, { isActive: false });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ id: user.id, isActive: false });
    expect((await storedUser(user.id)).passwordHash).toBe(before.passwordHash);
    expect((await storedUser(other.id)).isActive).toBe(true);
  });

  it("resets the password", async () => {
    const user = await createdUser();
    const res = await request("PATCH", `/users/${user.id}`, { password: "changed-1234" });
    expect(res.status).toBe(200);
    expect(await verify((await storedUser(user.id)).passwordHash, "changed-1234")).toBe(true);
  });

  it("answers 404 for an unknown user", async () => {
    const res = await request("PATCH", `/users/${UNKNOWN_ID}`, { isActive: false });
    expect(res.status).toBe(404);
  });

  it("answers 400 when nothing changes", async () => {
    const user = await createdUser();
    expect((await request("PATCH", `/users/${user.id}`, {})).status).toBe(400);
  });
});
