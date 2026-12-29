// Contract of customer: /customers and /devices - docs/04-api-design.md section 3.
// The /internal/* endpoints of customer are in internal.ts.
import { z } from "zod";
import { DeviceTypeSchema } from "../enums";

// --- Normalization, used to validate, to store and to search (docs/03-database.md section 4) ---

/** "081-234-5678" and "+66 81 234 5678" both become "0812345678". */
export function normalizePhone(phone: string): string {
  return phone
    .replace(/[^\d+]/g, "")
    .replace(/^\+66/, "0")
    .replace(/\D/g, "");
}

/** Licence plate or serial number: "SN-DEMO 01" becomes "sndemo01". */
export function normalizeIdentifier(identifier: string): string {
  return identifier.toLowerCase().replace(/[\s-]/g, "");
}

// --- Building blocks ---

const IdSchema = z.uuid();

/** ISO-8601 timestamp in UTC, e.g. "2026-01-31T08:00:00Z". Other offsets are rejected. */
const UtcDateTimeSchema = z.iso.datetime();

const RequiredTextSchema = z.string().trim().min(1);

/** null = no value. An empty string is refused, so there is only one way to say "nothing". */
const NullableTextSchema = RequiredTextSchema.nullable();

/** Kept as typed. Thai numbers only: 9 digits (landline) or 10 digits (mobile), or +66. */
const PhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]+$/, "Expected digits, spaces, dashes or brackets")
  .refine((phone) => /^0\d{8,9}$/.test(normalizePhone(phone)), "Expected a Thai phone number");

/** Kept as typed, but there must be something left to search for. */
const IdentifierSchema = RequiredTextSchema.refine(
  (identifier) => normalizeIdentifier(identifier) !== "",
  "Expected a licence plate or serial number",
);

export const CustomerSchema = z.object({
  id: IdSchema,
  name: z.string(),
  phone: z.string(),
  lineId: z.string().nullable(),
  createdAt: UtcDateTimeSchema,
  updatedAt: UtcDateTimeSchema,
});
export type Customer = z.infer<typeof CustomerSchema>;

export const DeviceSchema = z.object({
  id: IdSchema,
  customerId: IdSchema,
  type: DeviceTypeSchema,
  brandModel: z.string(),
  identifierNo: z.string(),
  notes: z.string().nullable(),
  createdAt: UtcDateTimeSchema,
  updatedAt: UtcDateTimeSchema,
});
export type Device = z.infer<typeof DeviceSchema>;

export const CustomerParamsSchema = z.object({ id: IdSchema });
export type CustomerParams = z.infer<typeof CustomerParamsSchema>;

// --- GET /customers?q=&page=&pageSize= ---

/** `q` matches the name or the phone. Without `q`, or when it is empty, everyone is listed. */
export const ListCustomersQuerySchema = z.object({
  q: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListCustomersQuery = z.infer<typeof ListCustomersQuerySchema>;

export const ListCustomersResponseSchema = z.object({
  data: z.array(CustomerSchema),
  page: z.int().positive(),
  pageSize: z.int().positive(),
  total: z.int().nonnegative(),
});
export type ListCustomersResponse = z.infer<typeof ListCustomersResponseSchema>;

// --- POST /customers ---

/** Answers 201, or 409 PHONE_EXISTS when another customer has the phone. */
export const CreateCustomerBodySchema = z.object({
  name: RequiredTextSchema,
  phone: PhoneSchema,
  lineId: NullableTextSchema.optional(),
});
export type CreateCustomerBody = z.infer<typeof CreateCustomerBodySchema>;

export const CreateCustomerResponseSchema = CustomerSchema;
export type CreateCustomerResponse = z.infer<typeof CreateCustomerResponseSchema>;

/** `details` of 409 PHONE_EXISTS: the customer who already has the phone. */
export const PhoneExistsDetailsSchema = z.object({
  customer: CustomerSchema.pick({ id: true, name: true, phone: true }),
});
export type PhoneExistsDetails = z.infer<typeof PhoneExistsDetailsSchema>;

// --- GET /customers/:id ---

export const GetCustomerResponseSchema = CustomerSchema;
export type GetCustomerResponse = z.infer<typeof GetCustomerResponseSchema>;

// --- PATCH /customers/:id ---

/** Only the given fields change. `lineId: null` clears it. 409 PHONE_EXISTS as in POST. */
export const UpdateCustomerBodySchema = CreateCustomerBodySchema.partial().refine(
  (body) => Object.values(body).some((value) => value !== undefined),
  "Expected at least one field to change",
);
export type UpdateCustomerBody = z.infer<typeof UpdateCustomerBodySchema>;

export const UpdateCustomerResponseSchema = CustomerSchema;
export type UpdateCustomerResponse = z.infer<typeof UpdateCustomerResponseSchema>;

// --- GET /customers/:id/devices ---

/** Not paginated: one customer has only a few devices. */
export const ListCustomerDevicesResponseSchema = z.object({ data: z.array(DeviceSchema) });
export type ListCustomerDevicesResponse = z.infer<typeof ListCustomerDevicesResponseSchema>;

// --- POST /devices ---

/** Answers 201, or 404 NOT_FOUND when the customer does not exist. */
export const CreateDeviceBodySchema = z.object({
  customerId: IdSchema,
  type: DeviceTypeSchema,
  brandModel: RequiredTextSchema,
  identifierNo: IdentifierSchema,
  notes: NullableTextSchema.optional(),
});
export type CreateDeviceBody = z.infer<typeof CreateDeviceBodySchema>;

export const CreateDeviceResponseSchema = DeviceSchema;
export type CreateDeviceResponse = z.infer<typeof CreateDeviceResponseSchema>;
