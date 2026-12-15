// The example of docs/02-architecture.md section 5.1. Keep both the same.
import { createRoute } from "@hono/zod-openapi";
import {
  DeductionBodySchema,
  DeductionResponseSchema,
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  type GetDeviceResponse,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { describe, expect, it } from "vitest";
import {
  AppError,
  createApp,
  createRouter,
  type InternalClaims,
  requireIssuer,
  requireRole,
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

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const phone: GetDeviceResponse = {
  id: uuid(1),
  type: "PHONE",
  brandModel: "Test Phone",
  identifierNo: "SN-0001",
  customer: { id: uuid(2), name: "Test Customer", phone: "081-000-0000" },
};
const findDevice = async (id: string) => (id === phone.id ? phone : undefined);

// --- modules/devices/devices.route.ts ---

const getDevice = createRoute({
  method: "get",
  path: "/internal/devices/{id}",
  request: { params: GetDeviceParamsSchema },
  responses: {
    200: {
      description: "Device",
      content: { "application/json": { schema: GetDeviceResponseSchema } },
    },
    404: {
      description: "Not found",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

const devicesRouter = createRouter();
devicesRouter.use("/internal/devices/*", requireIssuer("repair"), requireRole("SYSTEM"));
devicesRouter.openapi(getDevice, async (c) => {
  const { id } = c.req.valid("param");
  const device = await findDevice(id);
  if (!device) throw new AppError("NOT_FOUND", "Device not found");
  return c.json(device, 200);
});

// --- a route with a JSON body ---

const deduct = createRoute({
  method: "post",
  path: "/internal/stock/deductions",
  request: {
    body: { required: true, content: { "application/json": { schema: DeductionBodySchema } } },
  },
  responses: {
    200: {
      description: "Deducted",
      content: { "application/json": { schema: DeductionResponseSchema } },
    },
  },
});

const stockRouter = createRouter();
stockRouter.use("/internal/stock/*", requireIssuer("repair"), requireRole("SYSTEM"));
stockRouter.openapi(deduct, (c) => c.json({ status: "DEDUCTED" as const }, 200));

// --- app.ts ---

const app = createApp({ service: "customer", internalJwtSecret: SECRET, log: () => {} });
app.route("/", devicesRouter);
app.route("/", stockRouter);

const fromRepair = () => bearer({ iss: "repair", sub: "repair", role: "SYSTEM" });

describe("GET /internal/devices/:id", () => {
  const get = (id: string, headers: Record<string, string> = {}) =>
    app.request(`/internal/devices/${id}`, { headers });

  it("answers the service that is allowed", async () => {
    const res = await get(phone.id, await fromRepair());
    expect(res.status).toBe(200);
    expect(GetDeviceResponseSchema.parse(await res.json())).toEqual(phone);
  });

  it("refuses everyone else", async () => {
    expect((await get(phone.id)).status).toBe(401);
    expect((await get(phone.id, await bearer({ role: "SYSTEM" }))).status).toBe(403);
    expect((await get(phone.id, await bearer({ iss: "repair" }))).status).toBe(403);
  });

  it("answers 400 for a bad id and 404 for an unknown one", async () => {
    const bad = await get("nope", await fromRepair());
    expect(bad.status).toBe(400);
    expect(ErrorEnvelopeSchema.parse(await bad.json()).error.code).toBe("VALIDATION_ERROR");

    const unknown = await get(uuid(9), await fromRepair());
    expect(unknown.status).toBe(404);
    expect(ErrorEnvelopeSchema.parse(await unknown.json()).error.code).toBe("NOT_FOUND");
  });
});

describe("POST /internal/stock/deductions", () => {
  const post = async (quantity: number) =>
    app.request("/internal/stock/deductions", {
      method: "POST",
      headers: { ...(await fromRepair()), "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: `quotation:${uuid(3)}`,
        ticketId: uuid(4),
        quotationId: uuid(3),
        items: [{ partId: uuid(5), quantity }],
      }),
    });

  it("accepts a valid body", async () => {
    expect((await post(2)).status).toBe(200);
  });

  it("points at the field that is wrong", async () => {
    const res = await post(0);
    expect(res.status).toBe(400);
    const { error } = ErrorEnvelopeSchema.parse(await res.json());
    expect(error.details).toMatchObject([{ in: "json", path: "items.0.quantity" }]);
  });
});
