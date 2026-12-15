import { describe, expect, it } from "vitest";
import {
  CreateUserBodySchema,
  CreateUserResponseSchema,
  GetMeResponseSchema,
  ListUsersQuerySchema,
  ListUsersResponseSchema,
  LoginBodySchema,
  LoginResponseSchema,
  UpdateUserBodySchema,
  UpdateUserParamsSchema,
  UpdateUserResponseSchema,
} from "../src/index";

const authUser = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Test Admin",
  email: "admin@example.test",
  role: "ADMIN",
};
const user = {
  ...authUser,
  isActive: true,
  createdAt: "2026-01-31T08:00:00Z",
  updatedAt: "2026-01-31T08:00:00Z",
};
const newUser = {
  name: "Test Staff",
  email: "staff@example.test",
  password: "a".repeat(8),
  role: "STAFF",
};
const list = { data: [user], page: 1, pageSize: 20, total: 1 };

describe("valid data", () => {
  it.each([
    ["login body", LoginBodySchema, { email: "admin@example.test", password: "x" }],
    ["login response", LoginResponseSchema, authUser],
    ["me response", GetMeResponseSchema, authUser],
    ["create body", CreateUserBodySchema, newUser],
    ["create response", CreateUserResponseSchema, user],
    ["list response", ListUsersResponseSchema, list],
    ["update params", UpdateUserParamsSchema, { id: user.id }],
    ["update response", UpdateUserResponseSchema, user],
  ])("accepts the %s unchanged", (_name, schema, value) => {
    expect(schema.parse(value)).toEqual(value);
  });
});

describe("email", () => {
  it.each(["", "admin", "admin@", "@example.test", "a b@example.test"])("rejects %j", (email) => {
    expect(LoginBodySchema.safeParse({ email, password: "x" }).success).toBe(false);
    expect(CreateUserBodySchema.safeParse({ ...newUser, email }).success).toBe(false);
  });

  it("parses to lowercase", () => {
    const email = "Admin@Example.TEST";
    expect(LoginBodySchema.parse({ email, password: "x" }).email).toBe("admin@example.test");
    expect(CreateUserBodySchema.parse({ ...newUser, email }).email).toBe("admin@example.test");
  });
});

describe("password", () => {
  it.each([
    [7, false],
    [8, true],
    [128, true],
    [129, false],
  ])("of %i characters when it is set: %s", (length, ok) => {
    const password = "a".repeat(length);
    expect(CreateUserBodySchema.safeParse({ ...newUser, password }).success).toBe(ok);
    expect(UpdateUserBodySchema.safeParse({ password }).success).toBe(ok);
  });

  it("has no length rule at login, but must not be empty", () => {
    const login = (password: string) =>
      LoginBodySchema.safeParse({ email: newUser.email, password }).success;
    expect(login("short")).toBe(true);
    expect(login("")).toBe(false);
  });
});

describe("role", () => {
  // SYSTEM and PUBLIC exist only in internal tokens, nobody can be given them.
  it.each(["OWNER", "admin", "SYSTEM", "PUBLIC"])("rejects %s", (role) => {
    expect(CreateUserBodySchema.safeParse({ ...newUser, role }).success).toBe(false);
    expect(UpdateUserBodySchema.safeParse({ role }).success).toBe(false);
    expect(LoginResponseSchema.safeParse({ ...authUser, role }).success).toBe(false);
  });
});

describe("responses never carry a password", () => {
  const secrets = { password: "secret", passwordHash: "secret", password_hash: "secret" };

  it.each([
    ["login", LoginResponseSchema, { ...authUser, ...secrets }],
    ["me", GetMeResponseSchema, { ...authUser, ...secrets }],
    ["create", CreateUserResponseSchema, { ...user, ...secrets }],
    ["update", UpdateUserResponseSchema, { ...user, ...secrets }],
    ["list", ListUsersResponseSchema, { ...list, data: [{ ...user, ...secrets }] }],
  ])("%s", (_name, schema, value) => {
    const output = JSON.stringify(schema.parse(value));
    expect(output).toContain(user.id);
    expect(output).not.toMatch(/password|secret/i);
  });
});

describe("GET /users query", () => {
  it("has defaults and reads numbers from text", () => {
    expect(ListUsersQuerySchema.parse({})).toEqual({ page: 1, pageSize: 20 });
    expect(ListUsersQuerySchema.parse({ page: "3", pageSize: "50" })).toEqual({
      page: 3,
      pageSize: 50,
    });
  });

  it.each([{ page: "0" }, { page: "x" }, { page: "1.5" }, { pageSize: "0" }, { pageSize: "101" }])(
    "rejects %j",
    (query) => {
      expect(ListUsersQuerySchema.safeParse(query).success).toBe(false);
    },
  );
});

describe("PATCH /users/:id body", () => {
  it("accepts one field, including isActive: false", () => {
    expect(UpdateUserBodySchema.parse({ isActive: false })).toEqual({ isActive: false });
  });

  it("rejects a body that changes nothing", () => {
    expect(UpdateUserBodySchema.safeParse({}).success).toBe(false);
    expect(UpdateUserBodySchema.safeParse({ email: "new@example.test" }).success).toBe(false);
  });
});
