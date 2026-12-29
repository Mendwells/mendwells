import { ErrorEnvelopeSchema, GetDeviceResponseSchema } from "@mendwell/contracts";
import { type InternalClaims, signInternalJwt } from "@mendwell/service-kit";
import { sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../../src/app";
import { db, pool } from "../../src/db/index";
import { customers, devices } from "../../src/db/schema";
import { env } from "../../src/env";

const UNKNOWN_ID = "00000000-0000-4000-8000-000000000099";

async function getDevice(id: string, claims: Partial<InternalClaims> = {}) {
  const token = await signInternalJwt(
    { iss: "repair", sub: "repair", role: "SYSTEM", rid: "rid-1", ...claims },
    env.INTERNAL_JWT_SECRET,
  );
  return app.request(`/internal/devices/${id}`, { headers: { Authorization: `Bearer ${token}` } });
}

async function storedDevice() {
  const [customer] = await db
    .insert(customers)
    .values({ name: "Test Customer", phone: "081-000-0000", phoneNormalized: "0810000000" })
    .returning();
  if (!customer) throw new Error("Customer was not stored");
  const [device] = await db
    .insert(devices)
    .values({
      customerId: customer.id,
      type: "VEHICLE",
      brandModel: "Test Bike",
      identifierNo: "1กข 1234",
      identifierNormalized: "1กข1234",
      notes: "Internal note",
    })
    .returning();
  if (!device) throw new Error("Device was not stored");
  return { customer, device };
}

beforeEach(() => db.execute(sql`TRUNCATE ${customers}, ${devices} RESTART IDENTITY CASCADE`));
afterAll(() => pool.end());

describe("GET /internal/devices/:id", () => {
  it("answers repair with exactly the fields of the contract", async () => {
    const { customer, device } = await storedDevice();

    const res = await getDevice(device.id);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(GetDeviceResponseSchema.parse(body)).toEqual(body);
    expect(body).toEqual({
      id: device.id,
      type: "VEHICLE",
      brandModel: "Test Bike",
      identifierNo: "1กข 1234",
      customer: { id: customer.id, name: "Test Customer", phone: "081-000-0000" },
    });
  });

  it("answers 404 for an unknown device", async () => {
    const res = await getDevice(UNKNOWN_ID);
    expect(res.status).toBe(404);
    expect(ErrorEnvelopeSchema.parse(await res.json()).error.code).toBe("NOT_FOUND");
  });

  it("answers 400 when the id is not a uuid", async () => {
    expect((await getDevice("nope")).status).toBe(400);
  });

  it("answers 401 without an internal token", async () => {
    expect((await app.request(`/internal/devices/${UNKNOWN_ID}`)).status).toBe(401);
  });

  it.each([
    ["another issuer", { iss: "gateway" }],
    ["a user role", { role: "ADMIN" }],
  ] as const)("answers 403 for %s", async (_name, claims) => {
    expect((await getDevice(UNKNOWN_ID, claims)).status).toBe(403);
  });
});
