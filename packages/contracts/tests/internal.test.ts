import { describe, expect, it } from "vitest";
import {
  CheckStockBodySchema,
  DeductionBodySchema,
  DeductionResponseSchema,
  ERROR_HTTP_STATUS,
  ErrorCodeSchema,
  ErrorEnvelopeSchema,
  GetMediaQuerySchema,
  GetPartsQuerySchema,
  GetPartsResponseSchema,
  GetPublicTicketResponseSchema,
  GetTicketsByDevicesResponseSchema,
  INTERNAL_ENDPOINTS,
  ReleaseDeductionParamsSchema,
} from "../src/index";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const now = "2026-01-31T08:00:00Z";
const device = {
  id: id(1),
  type: "VEHICLE",
  brandModel: "Honda Click 125i",
  identifierNo: "AB 1234",
};
const customer = { id: id(2), name: "Test Customer", phone: "081-000-0000" };
const items = [{ partId: id(3), quantity: 2 }];
const deduction = {
  idempotencyKey: `quotation:${id(5)}`,
  ticketId: id(4),
  quotationId: id(5),
  items,
};
const ticket = {
  id: id(4),
  ticketCode: "MW-260131-0001",
  deviceId: id(1),
  status: "COMPLETED",
  issueDescription: "Does not start",
  finalCost: "1250.00",
  createdAt: now,
  completedAt: now,
  deliveredAt: null,
};

type EndpointName = keyof typeof INTERNAL_ENDPOINTS;

/** A valid request and response for every endpoint. A missing endpoint fails the typecheck. */
const valid: Record<EndpointName, { request: Record<string, unknown>; response: unknown }> = {
  getDevice: { request: { params: { id: id(1) } }, response: { ...device, customer } },
  searchCustomers: {
    request: { query: { q: "0810000000" } },
    response: { data: [{ ...customer, devices: [device] }] },
  },
  getParts: {
    request: { query: { ids: `${id(3)},${id(6)}` } },
    response: {
      data: [{ id: id(3), sku: "BRK-01", name: "Brake pad", unitPrice: "350.00", isActive: true }],
    },
  },
  checkStock: {
    request: { body: { items } },
    response: { sufficient: false, shortages: [{ partId: id(3), requested: 2, available: 0 }] },
  },
  deductStock: { request: { body: deduction }, response: { status: "DEDUCTED" } },
  releaseDeduction: {
    request: { params: { key: deduction.idempotencyKey } },
    response: { status: "RELEASED" },
  },
  getTicketsByDevices: { request: { query: { deviceIds: id(1) } }, response: { data: [ticket] } },
  getPublicTicket: {
    request: { params: { token: "example-token" } },
    response: {
      ticketId: id(4),
      ticketCode: ticket.ticketCode,
      status: "WAITING_APPROVAL",
      customerPhone: "081-xxx-5678",
      device: { type: "VEHICLE", label: "Honda Click 125i", identifier: "1234" },
      timeline: [{ status: "PENDING", at: now }],
      activeQuotationStatus: "APPROVING",
    },
  },
  getTicketSummary: {
    request: { params: { id: id(4) } },
    response: { id: id(4), status: "PENDING", technicianId: null },
  },
  getMedia: {
    request: { query: { ticketId: id(4), visible: "true" } },
    response: {
      data: [
        {
          id: id(7),
          url: "http://localhost:9000/bucket/photo.jpg?signature=example",
          contentType: "image/jpeg",
          caption: null,
          visibleToCustomer: true,
          createdAt: now,
        },
      ],
    },
  },
};

describe("internal endpoints", () => {
  it("defines exactly the 10 endpoints of docs/04 section 4", () => {
    const routes = Object.values(INTERNAL_ENDPOINTS).map(
      (e) => `${e.provider} ${e.method} ${e.path}`,
    );
    expect(routes.sort()).toEqual([
      "customer GET /internal/devices/:id",
      "customer GET /internal/search",
      "inventory GET /internal/parts",
      "inventory POST /internal/stock/check",
      "inventory POST /internal/stock/deductions",
      "inventory POST /internal/stock/deductions/:key/release",
      "media GET /internal/media",
      "repair GET /internal/public/tickets/:token",
      "repair GET /internal/tickets",
      "repair GET /internal/tickets/:id/summary",
    ]);
  });

  it.each(Object.keys(valid) as EndpointName[])(
    "%s accepts a valid request and response",
    (name) => {
      const endpoint = INTERNAL_ENDPOINTS[name];
      const example = valid[name];
      expect(Object.keys(example.request)).toEqual(Object.keys(endpoint.request));
      for (const [part, schema] of Object.entries(endpoint.request)) {
        expect(schema.safeParse(example.request[part]).error).toBeUndefined();
      }
      expect(endpoint.response.safeParse(example.response).error).toBeUndefined();
    },
  );
});

describe("stock requests", () => {
  it.each([0, -1, 1.5, "2"])("rejects quantity %s", (quantity) => {
    const bad = [{ partId: id(3), quantity }];
    expect(CheckStockBodySchema.safeParse({ items: bad }).success).toBe(false);
    expect(DeductionBodySchema.safeParse({ ...deduction, items: bad }).success).toBe(false);
  });

  it("rejects an empty items array", () => {
    expect(CheckStockBodySchema.safeParse({ items: [] }).success).toBe(false);
    expect(DeductionBodySchema.safeParse({ ...deduction, items: [] }).success).toBe(false);
  });

  it.each([id(5), `ticket:${id(5)}`, "quotation:", "quotation:123", `quotation:${id(5)} `])(
    "rejects idempotency key %j",
    (key) => {
      expect(DeductionBodySchema.safeParse({ ...deduction, idempotencyKey: key }).success).toBe(
        false,
      );
      expect(ReleaseDeductionParamsSchema.safeParse({ key }).success).toBe(false);
    },
  );

  it("rejects an idempotency key that belongs to another quotation", () => {
    const body = { ...deduction, idempotencyKey: `quotation:${id(99)}` };
    expect(DeductionBodySchema.safeParse(body).success).toBe(false);
  });
});

describe("deduction status", () => {
  it("answers RELEASED for a key that was already released", () => {
    expect(DeductionResponseSchema.safeParse({ status: "RELEASED" }).success).toBe(true);
    expect(DeductionResponseSchema.safeParse({ status: "APPROVED" }).success).toBe(false);
  });
});

describe("public ticket masking", () => {
  const ticketWith = (customerPhone: string, identifier: string) => ({
    ...(valid.getPublicTicket.response as object),
    customerPhone,
    device: { type: "VEHICLE", label: "Honda Click 125i", identifier },
  });

  it.each(["081-xxx-5678", "02-xxx-5678"])("accepts masked phone %s", (phone) => {
    expect(GetPublicTicketResponseSchema.safeParse(ticketWith(phone, "1234")).success).toBe(true);
  });

  it.each(["081-234-5678", "0812345678"])("rejects raw phone %s", (phone) => {
    expect(GetPublicTicketResponseSchema.safeParse(ticketWith(phone, "1234")).success).toBe(false);
  });

  it.each(["AB 1234", "AB1234", ""])("rejects identifier %j", (identifier) => {
    const response = ticketWith("081-xxx-5678", identifier);
    expect(GetPublicTicketResponseSchema.safeParse(response).success).toBe(false);
  });
});

describe("query strings", () => {
  it("splits comma-separated ids", () => {
    expect(GetPartsQuerySchema.parse({ ids: `${id(1)},${id(2)}` })).toEqual({
      ids: [id(1), id(2)],
    });
  });

  it.each(["", `${id(1)},`, "not-an-id"])("rejects ids %j", (ids) => {
    expect(GetPartsQuerySchema.safeParse({ ids }).success).toBe(false);
  });

  it("parses visible as a boolean and keeps it optional", () => {
    expect(GetMediaQuerySchema.parse({ ticketId: id(4), visible: "false" }).visible).toBe(false);
    expect(GetMediaQuerySchema.parse({ ticketId: id(4) }).visible).toBeUndefined();
    expect(GetMediaQuerySchema.safeParse({ ticketId: id(4), visible: "yes" }).success).toBe(false);
  });
});

describe("shared formats", () => {
  it.each([1250, "1250", "1250.5", "1,250.00", "-1.00", "01.00"])(
    "rejects money %j",
    (unitPrice) => {
      const part = { id: id(3), sku: "BRK-01", name: "Brake pad", unitPrice, isActive: true };
      expect(GetPartsResponseSchema.safeParse({ data: [part] }).success).toBe(false);
    },
  );

  it.each(["2026-01-31T15:00:00+07:00", "2026-01-31", "2026-01-31 08:00:00"])(
    "rejects non-UTC or non-ISO time %s",
    (createdAt) => {
      const data = [{ ...ticket, createdAt }];
      expect(GetTicketsByDevicesResponseSchema.safeParse({ data }).success).toBe(false);
    },
  );
});

describe("error codes", () => {
  it("maps all 13 codes to the status in docs/04 section 7", () => {
    expect(ErrorCodeSchema.options).toHaveLength(13);
    expect(ERROR_HTTP_STATUS).toEqual({
      VALIDATION_ERROR: 400,
      UNAUTHENTICATED: 401,
      FORBIDDEN: 403,
      NOT_FOUND: 404,
      INVALID_TRANSITION: 409,
      INSUFFICIENT_STOCK: 409,
      PHONE_EXISTS: 409,
      EMAIL_EXISTS: 409,
      QUOTATION_NOT_EDITABLE: 409,
      RATE_LIMITED: 429,
      INTERNAL_ERROR: 500,
      UPSTREAM_ERROR: 502,
      UPSTREAM_UNAVAILABLE: 503,
    });
  });

  it("accepts the envelope with and without details, and requires requestId", () => {
    const error = { code: "INSUFFICIENT_STOCK", message: "Not enough stock", requestId: "req-1" };
    expect(ErrorEnvelopeSchema.safeParse({ error }).success).toBe(true);
    const withDetails = { error: { ...error, details: { partId: id(3) } } };
    expect(ErrorEnvelopeSchema.parse(withDetails)).toEqual(withDetails);
    expect(
      ErrorEnvelopeSchema.safeParse({ error: { ...error, requestId: undefined } }).success,
    ).toBe(false);
  });
});
