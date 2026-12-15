import { sign } from "hono/jwt";
import { describe, expect, it } from "vitest";
import {
  createApp,
  type InternalClaims,
  type InternalRole,
  internalAuth,
  requireIssuer,
  requireRole,
  signInternalJwt,
  verifyInternalJwt,
} from "../src/index";

const SECRET = "test-internal-secret-0123456789";
const claims = (overrides: Partial<InternalClaims> = {}): InternalClaims => ({
  iss: "gateway",
  sub: "user-1",
  role: "STAFF",
  rid: "rid-1",
  ...overrides,
});
const bearer = async (overrides: Partial<InternalClaims> = {}) => ({
  Authorization: `Bearer ${await signInternalJwt(claims(overrides), SECRET)}`,
});

const now = () => Math.floor(Date.now() / 1000);
const base64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

describe("signInternalJwt / verifyInternalJwt", () => {
  it("round-trips all six claims and lives 60 seconds", async () => {
    const payload = await verifyInternalJwt(await signInternalJwt(claims(), SECRET), SECRET);
    expect(payload).toEqual({ ...claims(), iat: expect.any(Number), exp: expect.any(Number) });
    expect(payload.exp - payload.iat).toBe(60);
  });

  it("accepts a token from a clock that runs 5 seconds ahead", async () => {
    const token = await signInternalJwt(claims(), SECRET, { issuedAt: now() + 5 });
    await expect(verifyInternalJwt(token, SECRET)).resolves.toMatchObject(claims());
  });
});

function setup(allowedIssuers?: string[]) {
  const app = createApp({ service: "customer", log: () => {} });
  app.get("/forgot-auth", requireRole("STAFF"), (c) => c.text("ok"));
  app.use(internalAuth({ secret: SECRET, allowedIssuers }));
  app.get("/whoami", (c) => c.json(c.var.internal));
  app.get("/repair-only", requireIssuer("repair"), (c) => c.text("ok"));
  app.get("/admin", requireRole("ADMIN"), (c) => c.text("ok"));
  app.get("/staff", requireRole("ADMIN", "STAFF", "TECHNICIAN"), (c) => c.text("ok"));
  app.get("/system", requireRole("SYSTEM"), (c) => c.text("ok"));
  return app;
}

describe("internalAuth", () => {
  const times = () => ({ iat: now(), exp: now() + 60 });
  const { rid: _rid, ...withoutRid } = claims();

  const refused: [string, () => string | undefined | Promise<string>][] = [
    ["no token", () => undefined],
    ["an empty token", () => "Bearer "],
    ["garbage", () => "Bearer not-a-token"],
    ["another scheme", async () => `Basic ${await signInternalJwt(claims(), SECRET)}`],
    [
      "another secret",
      async () => `Bearer ${await signInternalJwt(claims(), "another-secret-0123456789")}`,
    ],
    [
      "an expired token",
      async () => `Bearer ${await signInternalJwt(claims(), SECRET, { issuedAt: now() - 61 })}`,
    ],
    ["no exp", async () => `Bearer ${await sign({ ...claims(), iat: now() }, SECRET, "HS256")}`],
    [
      "alg none",
      () =>
        `Bearer ${base64url({ alg: "none", typ: "JWT" })}.${base64url({ ...claims(), ...times() })}.`,
    ],
    ["alg HS512", async () => `Bearer ${await sign({ ...claims(), ...times() }, SECRET, "HS512")}`],
    [
      "an unknown role",
      async () => `Bearer ${await sign({ ...claims(), ...times(), role: "ROOT" }, SECRET)}`,
    ],
    ["no rid", async () => `Bearer ${await sign({ ...withoutRid, ...times() }, SECRET)}`],
  ];

  it.each(refused)("refuses %s with the same 401", async (_name, header) => {
    const value = await header();
    const res = await setup().request("/whoami", {
      headers: value === undefined ? {} : { Authorization: value },
    });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({
      error: {
        code: "UNAUTHENTICATED",
        message: "Missing or invalid internal token",
        requestId: expect.any(String),
      },
    });
  });

  it("puts the identity claims in the context, whatever the case of Bearer", async () => {
    const { Authorization } = await bearer();
    const headers = { Authorization: Authorization.replace("Bearer", "bearer") };
    const res = await setup().request("/whoami", { headers });
    expect(await res.json()).toEqual(claims());
  });

  it("refuses an issuer that is not allowed with 403", async () => {
    const app = setup(["repair"]);
    expect((await app.request("/whoami", { headers: await bearer() })).status).toBe(403);
    const headers = await bearer({ iss: "repair" });
    expect((await app.request("/whoami", { headers })).status).toBe(200);
  });
});

describe("requireIssuer / requireRole", () => {
  it("refuses another issuer with 403", async () => {
    const get = async (iss: string) =>
      (await setup().request("/repair-only", { headers: await bearer({ iss }) })).status;
    expect(await get("gateway")).toBe(403);
    expect(await get("repair")).toBe(200);
  });

  it.each<[InternalRole, number, number, number]>([
    ["ADMIN", 200, 200, 403],
    ["STAFF", 403, 200, 403],
    ["TECHNICIAN", 403, 200, 403],
    ["SYSTEM", 403, 403, 200],
    ["PUBLIC", 403, 403, 403],
  ])("%s gets %i on /admin, %i on /staff and %i on /system", async (role, ...expected) => {
    const app = setup();
    const headers = await bearer({ role });
    const statuses = await Promise.all(
      ["/admin", "/staff", "/system"].map(async (p) => (await app.request(p, { headers })).status),
    );
    expect(statuses).toEqual(expected);
  });

  it("refuses with 401 when internalAuth did not run", async () => {
    const res = await setup().request("/forgot-auth", { headers: await bearer() });
    expect(res.status).toBe(401);
  });
});
