import { once } from "node:events";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  type AppError,
  createServiceClient,
  isAppError,
  type ServiceClientOptions,
  verifyInternalJwt,
} from "../src/index";

const SECRET = "test-internal-secret-0123456789";

const schema = z.object({ value: z.number() });
const base = { schema, requestId: "rid-1" };

const reply = (status: number, body: unknown) => () =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
const envelope = (code: string, details?: unknown) => ({
  error: { code, message: "upstream says", details, requestId: "rid-1" },
});

/** The last reply repeats, so one reply means "always answer this". */
function setup(replies: (() => Response)[], options: Partial<ServiceClientOptions> = {}) {
  let calls = 0;
  const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
    const next = replies[Math.min(calls++, replies.length - 1)];
    if (!next) throw new Error("no reply");
    return next();
  });
  const client = createServiceClient({
    service: "inventory",
    caller: "repair",
    baseUrl: "http://inventory.test/",
    secret: SECRET,
    retryDelayMs: 0,
    fetch: fetchMock,
    ...options,
  });
  return { client, fetchMock };
}

const tokenOf = (init?: RequestInit) =>
  new Headers(init?.headers).get("Authorization")?.replace("Bearer ", "") ?? "";

async function failure(promise: Promise<unknown>): Promise<AppError> {
  const error = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  if (!isAppError(error)) throw new Error("Expected an AppError");
  const visible = JSON.stringify([error.message, error.details]);
  expect(visible).not.toContain("http://");
  expect(visible).not.toMatch(/eyJ|Bearer/);
  return error;
}

describe("a successful call", () => {
  it("sends identity, request id, query and body", async () => {
    const { client, fetchMock } = setup([reply(200, { value: 1, extra: true })]);
    await expect(
      client.post("/internal/x", { ...base, query: { a: "1,2", b: undefined }, body: { n: 1 } }),
    ).resolves.toEqual({ value: 1 });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("http://inventory.test/internal/x?a=1%2C2");
    expect(init).toMatchObject({ method: "POST", body: '{"n":1}', redirect: "error" });
    const headers = new Headers(init?.headers);
    expect(headers.get("X-Request-Id")).toBe("rid-1");
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(await verifyInternalJwt(tokenOf(init), SECRET)).toMatchObject({
      iss: "repair",
      sub: "repair",
      role: "SYSTEM",
      rid: "rid-1",
    });
  });

  it("can act as a user", async () => {
    const { client, fetchMock } = setup([reply(200, { value: 1 })]);
    await client.get("/x", { ...base, as: { sub: "user-1", role: "STAFF" } });
    const token = tokenOf(fetchMock.mock.calls[0]?.[1]);
    expect(await verifyInternalJwt(token, SECRET)).toMatchObject({
      iss: "repair",
      sub: "user-1",
      role: "STAFF",
    });
  });

  it("refuses a path that could change the host", async () => {
    const { client, fetchMock } = setup([reply(200, { value: 1 })]);
    await expect(client.get("@other.test/x", base)).rejects.toThrow(TypeError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("retries", () => {
  const broken = reply(500, "oops");

  it("calls GET three times at most", async () => {
    const { client, fetchMock } = setup([broken]);
    expect(await failure(client.get("/x", base))).toMatchObject({
      code: "UPSTREAM_ERROR",
      status: 502,
      details: { service: "inventory", upstreamStatus: 500 },
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("returns the value when a retry succeeds", async () => {
    const { client, fetchMock } = setup([broken, reply(200, { value: 2 })]);
    await expect(client.get("/x", base)).resolves.toEqual({ value: 2 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("calls a plain POST once", async () => {
    const { client, fetchMock } = setup([broken]);
    await failure(client.post("/x", { ...base, body: {} }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a POST that is marked idempotent", async () => {
    const { client, fetchMock } = setup([broken]);
    await failure(client.post("/x", { ...base, body: {}, idempotent: true }));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("error mapping", () => {
  it("keeps a domain error with its details and does not retry it", async () => {
    const details = { shortages: [{ partId: "p1" }] };
    const { client, fetchMock } = setup([reply(409, envelope("INSUFFICIENT_STOCK", details))]);
    expect(await failure(client.get("/x", base))).toMatchObject({
      code: "INSUFFICIENT_STOCK",
      status: 409,
      message: "upstream says",
      details,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    [400, "VALIDATION_ERROR"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [429, "RATE_LIMITED"],
  ])("does not blame the user for an upstream %i", async (status, code) => {
    const { client, fetchMock } = setup([reply(status, envelope(code))]);
    expect(await failure(client.get("/x", base))).toMatchObject({
      code: "UPSTREAM_ERROR",
      details: { service: "inventory", upstreamStatus: status, upstreamCode: code },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("treats a 404 without an envelope as a fault", async () => {
    const { client } = setup([reply(404, "<html>")]);
    expect(await failure(client.get("/x", base))).toMatchObject({
      code: "UPSTREAM_ERROR",
      details: { service: "inventory", upstreamStatus: 404 },
    });
  });

  it.each([
    ["another shape", schema, { value: "one" }],
    ["something that is not JSON", schema, "<html>"],
    ["no JSON, even if the schema accepts anything", z.unknown(), ""],
  ])("refuses a 200 with %s", async (_name, expected, body) => {
    const { client, fetchMock } = setup([reply(200, body)]);
    expect(await failure(client.get("/x", { ...base, schema: expected }))).toMatchObject({
      code: "UPSTREAM_ERROR",
      details: { service: "inventory", reason: "invalid_response" },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("over a real connection", () => {
  let server: Server | undefined;
  afterEach(() => {
    server?.closeAllConnections();
    server?.close();
    server = undefined;
  });

  async function listen(listener: RequestListener) {
    server = createServer(listener).listen(0, "127.0.0.1");
    await once(server, "listening");
    const { port } = server.address() as AddressInfo;
    return setup([], { baseUrl: `http://127.0.0.1:${port}`, fetch: undefined }).client;
  }

  it("parses the response", async () => {
    const client = await listen((_req, res) => res.end('{"value":3}'));
    await expect(client.get("/x", base)).resolves.toEqual({ value: 3 });
  });

  it.each<[string, RequestListener]>([
    ["never answers", () => {}],
    ["stops halfway through the body", (_req, res) => res.writeHead(200).write('{"value":')],
  ])("times out when the service %s", async (_name, listener) => {
    const client = await listen(listener);
    const startedAt = Date.now();
    expect(await failure(client.post("/x", { ...base, timeoutMs: 100 }))).toMatchObject({
      code: "UPSTREAM_UNAVAILABLE",
      status: 503,
      details: { service: "inventory", reason: "timeout" },
    });
    expect(Date.now() - startedAt).toBeLessThan(1000);
  });

  it("does not follow redirects", async () => {
    const client = await listen((_req, res) => res.writeHead(302, { Location: "/y" }).end());
    expect((await failure(client.post("/x", base))).code).toBe("UPSTREAM_UNAVAILABLE");
  });

  it("reports a service that is not running", async () => {
    const { client } = setup([], { baseUrl: "http://127.0.0.1:1", fetch: undefined });
    expect(await failure(client.get("/x", base))).toMatchObject({
      code: "UPSTREAM_UNAVAILABLE",
      details: { service: "inventory", reason: "network" },
    });
  });
});
