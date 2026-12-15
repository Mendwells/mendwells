import { createRoute, z } from "@hono/zod-openapi";
import { ErrorEnvelopeSchema } from "@mendwell/contracts";
import { DrizzleQueryError } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import {
  AppError,
  type CreateAppOptions,
  createApp,
  HealthResponseSchema,
  REQUEST_ID_HEADER,
} from "../src/index";

const SECRET = "test-internal-secret-0123456789";

function setup(options: Partial<CreateAppOptions> = {}) {
  const lines: string[] = [];
  const app = createApp({ service: "customer", log: (line) => lines.push(line), ...options });
  return { app, lines };
}

const post = (body: string, contentType = "application/json") => ({
  method: "POST",
  headers: { "Content-Type": contentType },
  body,
});

describe("/health", () => {
  async function health(options: Partial<CreateAppOptions>, path = "/health") {
    const res = await setup(options).app.request(path);
    expect(res.headers.get(REQUEST_ID_HEADER)).toBeTruthy();
    return { status: res.status, body: HealthResponseSchema.strict().parse(await res.json()) };
  }

  it("is 200 when the database answers", async () => {
    expect(await health({ checkDb: async () => {} })).toEqual({
      status: 200,
      body: { status: "ok", service: "customer", db: "up" },
    });
  });

  const down = { status: 503, body: { status: "error", service: "customer", db: "down" } };

  it("is 503 when the database fails", async () => {
    const checkDb = () => Promise.reject(new Error("secret-host"));
    expect(await health({ checkDb })).toEqual(down);
  });

  it("is 503 when the database does not answer in time", async () => {
    const checkDb = () => new Promise<void>(() => {});
    expect(await health({ checkDb, healthTimeoutMs: 20 })).toEqual(down);
  });

  it("has no db key without a database", async () => {
    expect(await health({ service: "gateway" })).toEqual({
      status: 200,
      body: { status: "ok", service: "gateway" },
    });
  });

  it("can be served on several paths", async () => {
    const healthPaths = ["/health", "/api/v1/health"];
    expect((await health({ healthPaths })).status).toBe(200);
    expect((await health({ healthPaths }, "/api/v1/health")).status).toBe(200);
  });

  it("needs no token while other paths do", async () => {
    const { app } = setup({ internalJwtSecret: SECRET });
    expect((await app.request("/health")).status).toBe(200);
    const refused = await app.request("/anything");
    expect(refused.status).toBe(401);
    expect(refused.headers.get(REQUEST_ID_HEADER)).toBeTruthy();
  });
});

describe("errors", () => {
  const itemRoute = createRoute({
    method: "post",
    path: "/items",
    request: {
      body: {
        required: true,
        content: {
          "application/json": {
            schema: z.object({ items: z.array(z.object({ quantity: z.int().positive() })) }),
          },
        },
      },
    },
    responses: { 200: { description: "ok" } },
  });

  function errorApp() {
    const { app } = setup();
    app.get("/stock", () => {
      throw new AppError("INSUFFICIENT_STOCK", "Not enough", { details: { partId: "p1" } });
    });
    app.get("/crash", () => {
      throw new Error("secret-detail");
    });
    app.get("/crash-string", () => {
      throw "secret-detail";
    });
    app.openapi(itemRoute, (c) => c.body(null, 200));
    return app;
  }

  async function failing(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set(REQUEST_ID_HEADER, "rid-1");
    const res = await errorApp().request(path, { ...init, headers });
    const text = await res.text();
    const everything = text + JSON.stringify([...res.headers]);
    expect(res.headers.get(REQUEST_ID_HEADER)).toBe("rid-1");
    expect(everything).not.toContain("secret-detail");
    expect(everything).not.toMatch(/\bat .+:\d+:\d+/); // a stack frame
    const { error } = ErrorEnvelopeSchema.parse(JSON.parse(text));
    expect(error.requestId).toBe("rid-1");
    return { status: res.status, error };
  }

  it("keeps the code and details of an AppError", async () => {
    const { status, error } = await failing("/stock");
    expect(status).toBe(409);
    expect(error).toMatchObject({ code: "INSUFFICIENT_STOCK", details: { partId: "p1" } });
  });

  it.each(["/crash", "/crash-string"])("hides the reason of %s", async (path) => {
    const { status, error } = await failing(path);
    expect(status).toBe(500);
    expect(error).toMatchObject({ code: "INTERNAL_ERROR", message: "Internal server error" });
  });

  it("answers 404 for an unknown path", async () => {
    const { status, error } = await failing("/nowhere");
    expect(status).toBe(404);
    expect(error.code).toBe("NOT_FOUND");
  });

  it("reports where the body is wrong, not what was sent", async () => {
    const { status, error } = await failing(
      "/items",
      post('{"items":[{"quantity":"secret-detail"}]}'),
    );
    expect(status).toBe(400);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.details).toEqual([
      { in: "json", path: "items.0.quantity", message: expect.any(String) },
    ]);
  });

  it("answers 400 for broken JSON", async () => {
    const { status, error } = await failing("/items", post("{oops"));
    expect(status).toBe(400);
    expect(error).toMatchObject({
      code: "VALIDATION_ERROR",
      details: { reason: "malformed_request" },
    });
  });

  it("answers 400 for the wrong Content-Type", async () => {
    const { status, error } = await failing("/items", post("hello", "text/plain"));
    expect(status).toBe(400);
    expect(error).toMatchObject({
      code: "VALIDATION_ERROR",
      details: { reason: "unsupported_media_type" },
    });
  });
});

describe("access log", () => {
  const TOKEN = "REAL-PUBLIC-TOKEN";

  it("prints the route pattern, never the path, query or headers", async () => {
    const { app, lines } = setup();
    app.get("/public/tickets/:token", (c) => c.text("ok"));
    await app.request(`/public/tickets/${TOKEN}?q=${TOKEN}`, {
      headers: { Authorization: `Bearer ${TOKEN}`, [REQUEST_ID_HEADER]: "rid-1" },
    });
    await app.request(`/unknown/${TOKEN}`);

    expect(lines.map((line) => JSON.parse(line))).toEqual([
      {
        level: "info",
        msg: "request",
        service: "customer",
        requestId: "rid-1",
        method: "GET",
        route: "/public/tickets/:token",
        status: 200,
        durationMs: expect.any(Number),
      },
      expect.objectContaining({ route: "(unmatched)", status: 404 }),
    ]);
    expect(lines.join()).not.toContain(TOKEN);
  });

  it("prints the pattern of a route that a middleware refused", async () => {
    const { app, lines } = setup({ internalJwtSecret: SECRET });
    app.get("/public/tickets/:token", (c) => c.text("ok"));
    await app.request(`/public/tickets/${TOKEN}`);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({
      route: "/public/tickets/:token",
      status: 401,
    });
    expect(lines.join()).not.toContain(TOKEN);
  });

  it("is silent for a healthy /health only", async () => {
    const up = setup({ checkDb: async () => {} });
    await up.app.request("/health");
    expect(up.lines).toEqual([]);

    const down = setup({ checkDb: () => Promise.reject(new Error("down")) });
    await down.app.request("/health");
    expect(down.lines).toHaveLength(1);
  });

  it("explains a 500 but never prints database parameters", async () => {
    const { app, lines } = setup();
    app.get("/crash", () => {
      throw new TypeError("x is not a function");
    });
    app.get("/query", () => {
      const cause = Object.assign(new Error("duplicate 081-000-0000"), { code: "23505" });
      throw new DrizzleQueryError("insert into customers", ["081-000-0000"], cause);
    });
    await app.request("/crash");
    await app.request("/query");

    const [crash, query] = lines.map((line) => JSON.parse(line));
    expect(crash).toMatchObject({
      level: "error",
      err: { name: "TypeError", message: "x is not a function" },
    });
    expect(crash.err.stack.length).toBeGreaterThan(0);
    expect(query.err.message).toBe("Database error (code 23505)");
    expect(lines.join()).not.toContain("081-000-0000");
  });

  it("leaves the stack out in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const { app, lines } = setup();
    app.get("/crash", () => {
      throw new Error("boom");
    });
    await app.request("/crash");
    vi.unstubAllEnvs();
    expect(JSON.parse(lines[0] ?? "").err).toEqual({ name: "Error", message: "boom" });
  });
});
