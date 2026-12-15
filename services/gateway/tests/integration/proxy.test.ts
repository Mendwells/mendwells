import { ErrorEnvelopeSchema } from "@mendwell/contracts";
import { verifyInternalJwt } from "@mendwell/service-kit";
import { sign } from "hono/jwt";
import { describe, expect, it, vi } from "vitest";
import { createGatewayApp } from "../../src/app";
import { env } from "../../src/env";

type Call = { method: string; url: string; headers: Headers; body: string };

/** The gateway in front of a fake upstream that records what it receives. */
function setup(
  reply: (request: Request) => Response | Promise<Response> = () => Response.json({}),
) {
  const calls: Call[] = [];
  const lines: string[] = [];
  const app = createGatewayApp({
    env,
    log: (line) => lines.push(line),
    fetch: async (input, init) => {
      const request = new Request(input, init);
      const { method, url, headers } = request;
      calls.push({ method, url, headers, body: await request.clone().text() });
      return reply(request);
    },
  });
  return { app, calls, lines };
}

const now = () => Math.floor(Date.now() / 1000);

async function session(
  claims: Record<string, unknown> = {},
  secret = env.JWT_SECRET,
): Promise<Record<string, string>> {
  const token = await sign(
    { sub: "user-1", role: "STAFF", exp: now() + 60, ...claims },
    secret,
    "HS256",
  );
  return { Cookie: `mw_session=${token}` };
}

const claimsSentTo = (call?: Call) =>
  verifyInternalJwt(
    call?.headers.get("Authorization")?.replace("Bearer ", "") ?? "",
    env.INTERNAL_JWT_SECRET,
  );

const errorOf = async (res: Response) => ErrorEnvelopeSchema.parse(await res.json()).error;

const SESSION_PATHS = [
  ["/auth/me/x", "identity"],
  ["/users", "identity"],
  ["/users/1", "identity"],
  ["/customers", "customer"],
  ["/customers/1/devices", "customer"],
  ["/devices", "customer"],
  ["/tickets/1/attachments", "media"],
  ["/attachments/1", "media"],
  ["/tickets", "repair"],
  ["/tickets/1", "repair"],
  ["/tickets/1/quotations", "repair"],
  ["/quotations/1/send", "repair"],
  ["/parts", "inventory"],
  ["/parts/1/movements", "inventory"],
] as const;

const PUBLIC_PATHS = [
  ["/public/tickets/T/quotation", "repair"],
  ["/public/tickets/T/quotation/approve", "repair"],
  ["/public/tickets/T/quotation/reject", "repair"],
] as const;

describe("routing", () => {
  it.each([...SESSION_PATHS, ...PUBLIC_PATHS])("sends %s to %s", async (path, service) => {
    const { app, calls } = setup();
    const res = await app.request(`/api/v1${path}?page=2&q=a%20b`, { headers: await session() });
    expect(res.status).toBe(200);
    expect(calls.map(({ url }) => url)).toEqual([`http://${service}.test${path}?page=2&q=a%20b`]);
  });

  it("keeps the method and a JSON body", async () => {
    const { app, calls } = setup();
    await app.request("/api/v1/tickets/1", {
      method: "PATCH",
      headers: { ...(await session()), "Content-Type": "application/json" },
      body: '{"a":1}',
    });
    expect(calls[0]).toMatchObject({ method: "PATCH", body: '{"a":1}' });
    expect(calls[0]?.headers.get("Content-Type")).toBe("application/json");
  });

  it("keeps an uploaded file", async () => {
    const { app, calls } = setup();
    const body = new FormData();
    body.set("file", new Blob(["x".repeat(100_000)]), "photo.png");
    const headers = await session();
    await app.request("/api/v1/tickets/1/attachments", { method: "POST", headers, body });
    expect(calls[0]?.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    expect(calls[0]?.body).toContain("x".repeat(100_000));
  });

  it.each([
    "/api/v1/internal/parts",
    "/api/v1/tickets/../internal/parts",
    "/api/v1/tickets/%2e%2e/internal/parts",
    "/api/v1/%69nternal/parts",
    "/api/v1//internal/parts",
    "/api/v1/ticketsX",
    "/api/v1/history",
    "/api/v1/public/tickets/T",
    "/api/%76%31/tickets",
    "/api/v%31/tickets",
    "/tickets",
  ])("answers 404 for %s and calls nobody", async (path) => {
    for (const headers of [{}, await session({ role: "ADMIN" })]) {
      const { app, calls } = setup();
      // An encoded prefix still matches a route, so without a session it may be a 401.
      const status = (await app.request(path, { headers })).status;
      expect(path.includes("%31") && !("Cookie" in headers) ? [401, 404] : [404]).toContain(status);
      expect(calls).toEqual([]);
    }
  });

  it("does not turn an encoded slash into a path separator", async () => {
    const { app, calls } = setup();
    const headers = await session();
    await app.request("/api/v1/tickets/..%2finternal%2fparts", { headers });
    expect(calls[0]?.url).toBe("http://repair.test/tickets/..%2finternal%2fparts");
  });
});

describe("session", () => {
  const refused: [string, () => Promise<Record<string, string>>][] = [
    ["no cookie", async () => ({})],
    ["garbage", async () => ({ Cookie: "mw_session=garbage" })],
    ["another secret", () => session({}, "another-session-secret-0123")],
    ["an expired session", () => session({ exp: now() - 1 })],
    ["no exp", () => session({ exp: undefined })],
    ["an unknown role", () => session({ role: "SYSTEM" })],
    ["no sub", () => session({ sub: undefined })],
  ];

  it.each(refused)("refuses %s with 401 on every protected path", async (_name, headers) => {
    const { app, calls } = setup();
    for (const [path] of SESSION_PATHS) {
      const res = await app.request(`/api/v1${path}`, { headers: await headers() });
      expect(res.status, path).toBe(401);
      expect((await errorOf(res)).code).toBe("UNAUTHENTICATED");
    }
    expect(calls).toEqual([]);
  });

  it("refuses an internal JWT used as a session, and the other way round", async () => {
    const { app, calls } = setup();
    const headers = await session({ iss: "gateway", rid: "r" }, env.INTERNAL_JWT_SECRET);
    expect((await app.request("/api/v1/tickets", { headers })).status).toBe(401);
    const { Cookie = "" } = await session();
    const bearer = { Authorization: Cookie.replace("mw_session=", "Bearer ") };
    const res = await app.request("/api/v1/tickets", { headers: bearer });
    expect(res.status).toBe(401);
    expect(calls).toEqual([]);
  });

  it("keeps TECHNICIAN away from media until tickets are checked", async () => {
    const { app, calls } = setup();
    const status = async (path: string, role: string) =>
      (await app.request(`/api/v1${path}`, { headers: await session({ role }) })).status;
    expect(await status("/tickets/1/attachments", "TECHNICIAN")).toBe(403);
    expect(await status("/attachments/1", "TECHNICIAN")).toBe(403);
    expect(calls).toEqual([]);
    expect(await status("/tickets/1/attachments", "STAFF")).toBe(200);
    expect(await status("/attachments/1", "ADMIN")).toBe(200);
    expect(await status("/tickets/1", "TECHNICIAN")).toBe(200);
  });
});

describe("what the service receives", () => {
  it("is the identity of the logged-in user", async () => {
    const { app, calls } = setup();
    const res = await app.request("/api/v1/tickets", {
      headers: await session({ sub: "user-9", role: "TECHNICIAN" }),
    });
    expect(await claimsSentTo(calls[0])).toMatchObject({
      iss: "gateway",
      sub: "user-9",
      role: "TECHNICIAN",
      rid: res.headers.get("X-Request-Id"),
    });
  });

  it.each(PUBLIC_PATHS)("is never more than PUBLIC on %s", async (path) => {
    for (const headers of [{}, await session({ role: "ADMIN" })]) {
      const { app, calls } = setup();
      await app.request(`/api/v1${path}`, { headers });
      expect(await claimsSentTo(calls[0])).toMatchObject({
        iss: "gateway",
        sub: "public",
        role: "PUBLIC",
      });
    }
  });

  it("does not contain credentials or ids chosen by the caller", async () => {
    const { app, calls } = setup();
    const res = await app.request("/api/v1/tickets", {
      headers: {
        ...(await session()),
        Accept: "application/json",
        Authorization: "Bearer chosen-by-caller",
        "X-Request-Id": "chosen-by-caller",
        "X-Other": "chosen-by-caller",
      },
    });
    const headers = calls[0]?.headers;
    expect(JSON.stringify([...(headers ?? [])])).not.toContain("chosen-by-caller");
    expect(headers?.has("Cookie")).toBe(false);
    expect(headers?.get("Accept")).toBe("application/json");
    expect(headers?.get("X-Request-Id")).toBe(res.headers.get("X-Request-Id"));
  });
});

describe("what the caller receives", () => {
  it.each([400, 403, 404, 409, 500])("is a %i from the service, unchanged", async (status) => {
    const body = { error: { code: "X", message: "from the service" } };
    const { app, calls } = setup(() => Response.json(body, { status }));
    const res = await app.request("/api/v1/tickets", { headers: await session() });
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual(body);
    expect(calls).toHaveLength(1);
  });

  it("is 502 when the service refuses our token, but a real 401 from login", async () => {
    const reply = () => Response.json({ error: "no" }, { status: 401 });
    const refused = await setup(reply).app.request("/api/v1/tickets", { headers: await session() });
    expect(refused.status).toBe(502);
    expect(await errorOf(refused)).toMatchObject({
      code: "UPSTREAM_ERROR",
      details: { service: "repair", upstreamStatus: 401 },
    });

    const production = createGatewayApp({
      env: { ...env, NODE_ENV: "production" },
      fetch: async () => reply(),
      log: () => {},
    });
    expect((await production.request("/api/v1/auth/login", { method: "POST" })).status).toBe(401);
  });

  it("includes every Set-Cookie", async () => {
    const { app } = setup(() => {
      const headers = new Headers();
      headers.append("Set-Cookie", "a=1; HttpOnly");
      headers.append("Set-Cookie", "b=2");
      return new Response(null, { status: 204, headers });
    });
    const res = await app.request("/api/v1/users", { headers: await session() });
    expect(res.status).toBe(204);
    expect(res.headers.getSetCookie()).toEqual(["a=1; HttpOnly", "b=2"]);
  });

  it.each(["GET", "POST"])("is 503 after one %s when the service is down", async (method) => {
    const { app, calls } = setup(() => {
      throw new TypeError("connect ECONNREFUSED secret-host");
    });
    const res = await app.request("/api/v1/parts", { method, headers: await session() });
    expect(res.status).toBe(503);
    const error = await errorOf(res);
    expect(error).toMatchObject({
      code: "UPSTREAM_UNAVAILABLE",
      details: { service: "inventory", reason: "network" },
    });
    expect(JSON.stringify(error)).not.toContain("secret-host");
    expect(calls).toHaveLength(1);
  });

  it.each([
    ["/parts", "inventory", 3000],
    ["/tickets", "repair", 10_000],
    ["/attachments/1", "media", 25_000],
  ])("is 503 when %s (%s) takes longer than %i ms", async (path, service, limit) => {
    const timeout = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 10);
      return controller.signal;
    });
    const { app } = setup(
      (request) =>
        new Promise((_resolve, reject) => {
          request.signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    );
    const res = await app.request(`/api/v1${path}`, { headers: await session() });
    expect(timeout).toHaveBeenCalledWith(limit);
    timeout.mockRestore();
    expect(res.status).toBe(503);
    expect((await errorOf(res)).details).toEqual({ service, reason: "timeout" });
  });
});

it("never logs a public token", async () => {
  const { app, lines } = setup();
  await app.request("/api/v1/public/tickets/REAL-TOKEN/quotation");
  await app.request("/api/v1/public/tickets/REAL-TOKEN");
  expect(JSON.parse(lines[0] ?? "").route).toBe("/api/v1/public/tickets/:token/quotation");
  expect(lines).toHaveLength(2);
  expect(lines.join()).not.toContain("REAL-TOKEN");
});
