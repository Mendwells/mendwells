// Contract of every service-to-service endpoint - docs/04-api-design.md section 4.
// All internal schemas live in this one file on purpose (see the exception in ADR-0002).
import { z } from "zod";
import {
  DeductionStatusSchema,
  DeviceTypeSchema,
  QuotationStatusSchema,
  TicketStatusSchema,
} from "../enums";

// --- Building blocks ---

const IdSchema = z.uuid();

/** Amount of money as a string with two decimals, e.g. "1250.00". Fits numeric(12,2). */
const MoneySchema = z.string().regex(/^(0|[1-9]\d{0,9})\.\d{2}$/, "Expected e.g. 1250.00");

/** ISO-8601 timestamp in UTC, e.g. "2026-01-31T08:00:00Z". Other offsets are rejected. */
const UtcDateTimeSchema = z.iso.datetime();

/** Comma-separated ids in a query string; parses to an array. */
const IdListSchema = z
  .string()
  .transform((value) => value.split(","))
  .pipe(z.array(IdSchema).min(1));

/** Customer phone as shown on the public portal, e.g. "081-xxx-5678". */
const MaskedPhoneSchema = z.string().regex(/^\d{2,3}-xxx-\d{4}$/, "Expected e.g. 081-xxx-5678");

/** Last 4 characters of a licence plate or serial number, without spaces and dashes. */
const MaskedIdentifierSchema = z.string().regex(/^[^\s-]{1,4}$/, "Expected the last 4 characters");

const IdParamsSchema = z.object({ id: IdSchema });

const IDEMPOTENCY_KEY_PREFIX = "quotation:";

/** "quotation:<quotationId>" - ADR-0004 */
export const IdempotencyKeySchema = z
  .string()
  .refine(
    (key) =>
      key.startsWith(IDEMPOTENCY_KEY_PREFIX) &&
      IdSchema.safeParse(key.slice(IDEMPOTENCY_KEY_PREFIX.length)).success,
    "Expected quotation:<quotationId>",
  );

/** Parts are counted in whole units. The same partId may appear more than once. */
export const StockItemSchema = z.object({
  partId: IdSchema,
  quantity: z.int().positive(),
});
export type StockItem = z.infer<typeof StockItemSchema>;

const InternalDeviceSchema = z.object({
  id: IdSchema,
  type: DeviceTypeSchema,
  brandModel: z.string(),
  identifierNo: z.string(),
});

const InternalCustomerSchema = z.object({
  id: IdSchema,
  name: z.string(),
  phone: z.string(),
});

// --- customer: GET /internal/devices/:id ---

export const GetDeviceParamsSchema = IdParamsSchema;
export type GetDeviceParams = z.infer<typeof GetDeviceParamsSchema>;

/** Everything repair snapshots onto a new ticket. */
export const GetDeviceResponseSchema = InternalDeviceSchema.extend({
  customer: InternalCustomerSchema,
});
export type GetDeviceResponse = z.infer<typeof GetDeviceResponseSchema>;

// --- customer: GET /internal/search?q= ---

export const SearchCustomersQuerySchema = z.object({ q: z.string().trim().min(1) });
export type SearchCustomersQuery = z.infer<typeof SearchCustomersQuerySchema>;

export const SearchCustomersResponseSchema = z.object({
  data: z.array(InternalCustomerSchema.extend({ devices: z.array(InternalDeviceSchema) })),
});
export type SearchCustomersResponse = z.infer<typeof SearchCustomersResponseSchema>;

// --- inventory: GET /internal/parts?ids= ---

export const GetPartsQuerySchema = z.object({ ids: IdListSchema });
export type GetPartsQuery = z.infer<typeof GetPartsQuerySchema>;

/** Contains only the parts that were found; unknown ids are not an error. */
export const GetPartsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: IdSchema,
      sku: z.string(),
      name: z.string(),
      unitPrice: MoneySchema,
      isActive: z.boolean(),
    }),
  ),
});
export type GetPartsResponse = z.infer<typeof GetPartsResponseSchema>;

// --- inventory: POST /internal/stock/check ---

export const CheckStockBodySchema = z.object({ items: z.array(StockItemSchema).min(1) });
export type CheckStockBody = z.infer<typeof CheckStockBodySchema>;

/** Always 200: this is a warning only, nothing is reserved. */
export const CheckStockResponseSchema = z.object({
  sufficient: z.boolean(),
  shortages: z.array(
    z.object({
      partId: IdSchema,
      requested: z.int().positive(),
      available: z.int().nonnegative(),
    }),
  ),
});
export type CheckStockResponse = z.infer<typeof CheckStockResponseSchema>;

// --- inventory: POST /internal/stock/deductions ---

export const DeductionBodySchema = z
  .object({
    idempotencyKey: IdempotencyKeySchema,
    ticketId: IdSchema,
    quotationId: IdSchema,
    items: z.array(StockItemSchema).min(1),
  })
  .refine((body) => body.idempotencyKey === `${IDEMPOTENCY_KEY_PREFIX}${body.quotationId}`, {
    path: ["idempotencyKey"],
    message: "Must refer to quotationId",
  });
export type DeductionBody = z.infer<typeof DeductionBodySchema>;

/**
 * A key that was already released answers RELEASED and deducts nothing.
 * The caller must approve the quotation only when status is DEDUCTED.
 */
export const DeductionResponseSchema = z.object({ status: DeductionStatusSchema });
export type DeductionResponse = z.infer<typeof DeductionResponseSchema>;

// --- inventory: POST /internal/stock/deductions/:key/release ---

export const ReleaseDeductionParamsSchema = z.object({ key: IdempotencyKeySchema });
export type ReleaseDeductionParams = z.infer<typeof ReleaseDeductionParamsSchema>;

export const ReleaseDeductionResponseSchema = z.object({ status: DeductionStatusSchema });
export type ReleaseDeductionResponse = z.infer<typeof ReleaseDeductionResponseSchema>;

// --- repair: GET /internal/tickets?deviceIds= ---

export const GetTicketsByDevicesQuerySchema = z.object({ deviceIds: IdListSchema });
export type GetTicketsByDevicesQuery = z.infer<typeof GetTicketsByDevicesQuerySchema>;

export const GetTicketsByDevicesResponseSchema = z.object({
  data: z.array(
    z.object({
      id: IdSchema,
      ticketCode: z.string(),
      deviceId: IdSchema,
      status: TicketStatusSchema,
      issueDescription: z.string(),
      finalCost: MoneySchema.nullable(),
      createdAt: UtcDateTimeSchema,
      completedAt: UtcDateTimeSchema.nullable(),
      deliveredAt: UtcDateTimeSchema.nullable(),
    }),
  ),
});
export type GetTicketsByDevicesResponse = z.infer<typeof GetTicketsByDevicesResponseSchema>;

// --- repair: GET /internal/public/tickets/:token ---

export const GetPublicTicketParamsSchema = z.object({ token: z.string().min(1) });
export type GetPublicTicketParams = z.infer<typeof GetPublicTicketParamsSchema>;

/**
 * No staff names, costs or user ids. Phone and identifier are masked by repair, so the raw
 * values never leave it. `ticketId` is for the gateway's call to media only:
 * the gateway must remove it before answering the customer.
 */
export const GetPublicTicketResponseSchema = z.object({
  ticketId: IdSchema,
  ticketCode: z.string(),
  status: TicketStatusSchema,
  customerPhone: MaskedPhoneSchema,
  device: z.object({
    type: DeviceTypeSchema,
    label: z.string(),
    identifier: MaskedIdentifierSchema,
  }),
  timeline: z.array(z.object({ status: TicketStatusSchema, at: UtcDateTimeSchema })),
  /** Lets the portal see an approval that ended without a ticket status change (no stock). */
  activeQuotationStatus: QuotationStatusSchema.extract(["SENT", "APPROVING"]).nullable(),
});
export type GetPublicTicketResponse = z.infer<typeof GetPublicTicketResponseSchema>;

// --- repair: GET /internal/tickets/:id/summary ---

export const GetTicketSummaryParamsSchema = IdParamsSchema;
export type GetTicketSummaryParams = z.infer<typeof GetTicketSummaryParamsSchema>;

export const GetTicketSummaryResponseSchema = z.object({
  id: IdSchema,
  status: TicketStatusSchema,
  technicianId: IdSchema.nullable(),
});
export type GetTicketSummaryResponse = z.infer<typeof GetTicketSummaryResponseSchema>;

// --- media: GET /internal/media?ticketId=&visible= ---

export const GetMediaQuerySchema = z.object({
  ticketId: IdSchema,
  /** Omitted = every photo; "true" / "false" = filter by visibleToCustomer. */
  visible: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});
export type GetMediaQuery = z.infer<typeof GetMediaQuerySchema>;

export const GetMediaResponseSchema = z.object({
  data: z.array(
    z.object({
      id: IdSchema,
      url: z.url(),
      contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      caption: z.string().nullable(),
      visibleToCustomer: z.boolean(),
      createdAt: UtcDateTimeSchema,
    }),
  ),
});
export type GetMediaResponse = z.infer<typeof GetMediaResponseSchema>;

// --- Index of all endpoints ---

/** One entry per row of the internal API table; `allowedIssuers` is checked against JWT `iss`. */
export const INTERNAL_ENDPOINTS = {
  getDevice: {
    provider: "customer",
    method: "GET",
    path: "/internal/devices/:id",
    allowedIssuers: ["repair"],
    request: { params: GetDeviceParamsSchema },
    response: GetDeviceResponseSchema,
  },
  searchCustomers: {
    provider: "customer",
    method: "GET",
    path: "/internal/search",
    allowedIssuers: ["gateway"],
    request: { query: SearchCustomersQuerySchema },
    response: SearchCustomersResponseSchema,
  },
  getParts: {
    provider: "inventory",
    method: "GET",
    path: "/internal/parts",
    allowedIssuers: ["repair"],
    request: { query: GetPartsQuerySchema },
    response: GetPartsResponseSchema,
  },
  checkStock: {
    provider: "inventory",
    method: "POST",
    path: "/internal/stock/check",
    allowedIssuers: ["repair"],
    request: { body: CheckStockBodySchema },
    response: CheckStockResponseSchema,
  },
  deductStock: {
    provider: "inventory",
    method: "POST",
    path: "/internal/stock/deductions",
    allowedIssuers: ["repair"],
    request: { body: DeductionBodySchema },
    response: DeductionResponseSchema,
  },
  releaseDeduction: {
    provider: "inventory",
    method: "POST",
    path: "/internal/stock/deductions/:key/release",
    allowedIssuers: ["repair"],
    request: { params: ReleaseDeductionParamsSchema },
    response: ReleaseDeductionResponseSchema,
  },
  getTicketsByDevices: {
    provider: "repair",
    method: "GET",
    path: "/internal/tickets",
    allowedIssuers: ["gateway"],
    request: { query: GetTicketsByDevicesQuerySchema },
    response: GetTicketsByDevicesResponseSchema,
  },
  getPublicTicket: {
    provider: "repair",
    method: "GET",
    path: "/internal/public/tickets/:token",
    allowedIssuers: ["gateway"],
    request: { params: GetPublicTicketParamsSchema },
    response: GetPublicTicketResponseSchema,
  },
  getTicketSummary: {
    provider: "repair",
    method: "GET",
    path: "/internal/tickets/:id/summary",
    allowedIssuers: ["gateway"],
    request: { params: GetTicketSummaryParamsSchema },
    response: GetTicketSummaryResponseSchema,
  },
  getMedia: {
    provider: "media",
    method: "GET",
    path: "/internal/media",
    allowedIssuers: ["gateway"],
    request: { query: GetMediaQuerySchema },
    response: GetMediaResponseSchema,
  },
} as const;
