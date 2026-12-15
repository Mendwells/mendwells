import { createRoute, z } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type CreateAppOptions, createApp, createRouter } from "../src/index";

const SECRET = "test-internal-secret-0123456789";

const setup = (options: Partial<CreateAppOptions> = {}) =>
  createApp({ service: "customer", internalJwtSecret: SECRET, log: () => {}, ...options });

const DocumentSchema = z.object({
  openapi: z.string(),
  info: z.object({ title: z.string() }),
  paths: z.record(z.string(), z.record(z.string(), z.unknown())),
});

async function getDocument(app: ReturnType<typeof setup>) {
  const res = await app.request("/openapi.json");
  expect(res.status).toBe(200);
  return DocumentSchema.parse(await res.json());
}

afterEach(() => vi.unstubAllEnvs());

describe("GET /openapi.json", () => {
  it("is an OpenAPI 3.1 document named after the service, and needs no token", async () => {
    const document = await getDocument(setup());
    expect(document.openapi).toMatch(/^3\.1\./);
    expect(document.info.title).toBe("customer");
  });

  it("describes every health path", async () => {
    const { paths } = await getDocument(setup({ healthPaths: ["/health", "/api/v1/health"] }));
    expect(Object.keys(paths)).toEqual(["/health", "/api/v1/health"]);
    expect(paths["/health"]?.get).toMatchObject({
      responses: {
        200: {
          content: {
            "application/json": { schema: { required: ["status", "service"] } },
          },
        },
        503: {},
      },
    });
  });

  it("contains a route mounted later, with the fields of its contracts schema", async () => {
    const router = createRouter();
    router.openapi(
      createRoute({
        method: "get",
        path: "/internal/devices/{id}",
        request: { params: GetDeviceParamsSchema },
        responses: {
          200: {
            description: "Device",
            content: { "application/json": { schema: GetDeviceResponseSchema } },
          },
        },
      }),
      () => {
        throw new Error("not called");
      },
    );
    const app = setup();
    app.route("/", router);

    const { paths } = await getDocument(app);
    expect(paths["/internal/devices/{id}"]?.get).toMatchObject({
      parameters: [{ name: "id", in: "path", required: true }],
      responses: {
        200: {
          content: {
            "application/json": {
              schema: {
                properties: {
                  id: { type: "string", format: "uuid" },
                  type: { enum: ["VEHICLE", "COMPUTER", "PHONE", "OTHER"] },
                  customer: { properties: { phone: { type: "string" } } },
                },
              },
            },
          },
        },
      },
    });
    // Being in the document does not open the route.
    expect((await app.request("/internal/devices/1")).status).toBe(401);
  });
});

describe("GET /docs", () => {
  it("is a page that loads /openapi.json, and needs no token", async () => {
    const res = await setup().request("/docs");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/html");
    expect(await res.text()).toContain("/openapi.json");
  });
});

describe("in production", () => {
  it.each(["/docs", "/openapi.json"])("%s answers 404 with and without auth", async (path) => {
    vi.stubEnv("NODE_ENV", "production");
    for (const app of [setup(), setup({ internalJwtSecret: undefined })]) {
      const res = await app.request(path);
      expect(res.status).toBe(404);
      expect(ErrorEnvelopeSchema.parse(await res.json()).error.code).toBe("NOT_FOUND");
      expect((await app.request("/health")).status).toBe(200);
    }
  });
});
