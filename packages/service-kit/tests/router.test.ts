import { createRoute, z } from "@hono/zod-openapi";
import { ErrorEnvelopeSchema } from "@mendwell/contracts";
import { expect, it } from "vitest";
import {
  AppError,
  createApp,
  createRouter,
  type InternalClaims,
  signInternalJwt,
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

const route = createRoute({
  method: "get",
  path: "/things/{id}",
  request: { params: z.object({ id: z.uuid() }) },
  responses: { 200: { description: "ok" } },
});

function setup() {
  const router = createRouter();
  router.openapi(route, (c) => c.body(null, 200));
  router.get("/missing", () => {
    throw new AppError("NOT_FOUND", "No such thing");
  });
  const app = createApp({ service: "customer", internalJwtSecret: SECRET, log: () => {} });
  app.route("/", router);
  return app;
}

async function failing(path: string, headers: Record<string, string> = {}) {
  const res = await setup().request(path, { headers });
  return { status: res.status, ...ErrorEnvelopeSchema.parse(await res.json()).error };
}

it("gives a mounted router the same validation errors as the app", async () => {
  expect(await failing("/things/nope", await bearer())).toMatchObject({
    status: 400,
    code: "VALIDATION_ERROR",
    details: [{ in: "param", path: "id" }],
  });
});

it("turns errors thrown in a mounted router into the envelope", async () => {
  expect(await failing("/missing", await bearer())).toMatchObject({
    status: 404,
    code: "NOT_FOUND",
    message: "No such thing",
  });
});

it("protects routers that are mounted later", async () => {
  expect(await failing("/missing")).toMatchObject({ status: 401, code: "UNAUTHENTICATED" });
  expect((await setup().request("/health")).status).toBe(200);
});
