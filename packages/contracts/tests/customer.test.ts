import { describe, expect, it } from "vitest";
import {
  CreateCustomerBodySchema,
  CreateDeviceBodySchema,
  ListCustomersQuerySchema,
  ListCustomersResponseSchema,
  normalizeIdentifier,
  normalizePhone,
  UpdateCustomerBodySchema,
} from "../src/index";

const ID = "00000000-0000-4000-8000-000000000101";
const customerBody = { name: "Test Customer", phone: "081-000-0000" };
const deviceBody = {
  customerId: ID,
  type: "VEHICLE",
  brandModel: "Test Bike",
  identifierNo: "1กข 1234",
};

describe("normalizePhone", () => {
  it.each(["0812345678", "081-234-5678", "081 234 5678", "+66812345678", "+66 81-234-5678"])(
    "turns %s into 0812345678",
    (phone) => expect(normalizePhone(phone)).toBe("0812345678"),
  );
});

describe("normalizeIdentifier", () => {
  it.each([
    ["1กข 1234", "1กข1234"],
    ["SN-DEMO-0001", "sndemo0001"],
    [" sn demo 0001 ", "sndemo0001"],
  ])("turns %s into %s", (identifier, expected) =>
    expect(normalizeIdentifier(identifier)).toBe(expected),
  );
});

describe("CreateCustomerBodySchema", () => {
  it("keeps the phone as typed", () => {
    expect(CreateCustomerBodySchema.parse(customerBody)).toEqual(customerBody);
  });

  it.each(["02-123-4567", "+66 81 234 5678", "(081) 234-5678"])("accepts phone %s", (phone) => {
    expect(CreateCustomerBodySchema.safeParse({ ...customerBody, phone }).success).toBe(true);
  });

  it.each(["", "12345", "08123456789", "812345678", "+1 202 555 0100", "0812345678 mom", "Bon"])(
    "refuses phone %j",
    (phone) => {
      expect(CreateCustomerBodySchema.safeParse({ ...customerBody, phone }).success).toBe(false);
    },
  );

  it("refuses a blank name and an empty lineId", () => {
    expect(CreateCustomerBodySchema.safeParse({ ...customerBody, name: "  " }).success).toBe(false);
    expect(CreateCustomerBodySchema.safeParse({ ...customerBody, lineId: "" }).success).toBe(false);
  });
});

describe("UpdateCustomerBodySchema", () => {
  it("leaves out what was not given, and null clears lineId", () => {
    expect(UpdateCustomerBodySchema.parse({ name: "New" })).toEqual({ name: "New" });
    expect(UpdateCustomerBodySchema.parse({ lineId: null })).toEqual({ lineId: null });
  });

  it("refuses a body that changes nothing", () => {
    expect(UpdateCustomerBodySchema.safeParse({}).success).toBe(false);
  });
});

describe("CreateDeviceBodySchema", () => {
  it("keeps the identifier as typed", () => {
    expect(CreateDeviceBodySchema.parse(deviceBody)).toEqual(deviceBody);
  });

  it.each([
    ["an identifier with nothing to search for", { identifierNo: " - " }],
    ["an unknown type", { type: "BOAT" }],
    ["a customerId that is not a uuid", { customerId: "1" }],
  ])("refuses %s", (_name, override) => {
    expect(CreateDeviceBodySchema.safeParse({ ...deviceBody, ...override }).success).toBe(false);
  });
});

describe("GET /customers", () => {
  it("reads the query from strings and fills the defaults", () => {
    expect(ListCustomersQuerySchema.parse({})).toEqual({ page: 1, pageSize: 20 });
    expect(ListCustomersQuerySchema.parse({ q: " 081 ", page: "2", pageSize: "50" })).toEqual({
      q: "081",
      page: 2,
      pageSize: 50,
    });
    expect(ListCustomersQuerySchema.safeParse({ pageSize: "101" }).success).toBe(false);
  });

  it("answers one page of customers", () => {
    const at = "2026-01-31T08:00:00Z";
    const page = {
      data: [{ ...customerBody, id: ID, lineId: null, createdAt: at, updatedAt: at }],
      page: 1,
      pageSize: 20,
      total: 1,
    };
    expect(ListCustomersResponseSchema.parse(page)).toEqual(page);
  });
});
