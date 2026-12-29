---

id: PLAN-009
title: contracts — schema ของลูกค้าและอุปกรณ์ (API ภายนอก)
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: Claude Code
executor: qonnow หรือ Claude Code (`/execute-plan 009`)
owner: qonnow
related: [FR-10, FR-11, ADR-0002, "Issue #23 (S1-06)", "Issue #108"]
---

# PLAN-009 · contracts: schema ของลูกค้าและอุปกรณ์

## 1. เป้าหมาย

กำหนดว่า `/customers` และ `/devices` รับและตอบข้อมูลหน้าตาแบบไหน เพื่อให้ #25 (API) และ #27 (หน้าเว็บ) ใช้ชุดเดียวกัน งานนี้**ไม่มี** database และไม่มี endpoint

## 2. บริบทและการตัดสินใจ

endpoint มาจาก [04 §3](../04-api-design.md) ส่วน customer รูปแบบไฟล์ตาม `schemas/auth.ts`

| #   | เรื่อง                                    | ตัดสินใจ                                                                     | เหตุผล / ทางเลือกที่ไม่เลือก                                                                                      |
| --- | --------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| D1  | field ที่ตอบ                              | ตามตารางใน 03 §4 แต่**ไม่ส่ง** `phone_normalized` และ `identifier_normalized` | เป็นค่าภายในสำหรับค้นหา                                                                                         |
| D2  | รูปแบบเบอร์ที่รับ                            | เบอร์ไทย: ตัดสัญลักษณ์แล้วขึ้นต้น `0` ยาว 9 หรือ 10 หลัก (บ้าน/มือถือ) รับ `+66` ด้วย      | portal ต้อง mask เป็น `081-xxx-5678` (04 §4) ซึ่งใช้ได้กับเบอร์ไทยเท่านั้น; ข้อแลกเปลี่ยนคือลูกค้าที่ใช้เบอร์ต่างประเทศจะบันทึกไม่ได้ |
| D3  | ค่าที่เก็บ                                  | คืนเบอร์และทะเบียน**ตามที่พิมพ์** (ตัดแค่ช่องว่างหัวท้าย)                               | 03 §4 เก็บค่าที่พิมพ์ไว้แสดงผล                                                                                     |
| D4  | `normalizePhone`, `normalizeIdentifier` | อยู่ใน `contracts` ข้าง schema                                                | schema ต้องใช้ตรวจอยู่แล้ว ถ้า service เขียนอีกชุด กฎอาจไม่ตรงกัน; เปลี่ยนจาก PLAN-008 D6 ที่คาดว่าจะทำใน #25               |
| D5  | ค่าว่าง (`lineId`, `notes`)               | ไม่มีค่า = `null` ส่ง `""` ได้ 400; `PATCH` ส่ง `null` เพื่อล้าง                    | มีวิธีบอก "ไม่มี" แบบเดียว; หน้าเว็บต้องแปลงช่องว่างเป็น `null`                                                         |
| D6  | `GET /customers/:id/devices`            | ตอบ `{data}` ไม่แบ่งหน้า                                                      | ลูกค้า 1 คนมีอุปกรณ์ไม่กี่ชิ้น และ 04 §3 ไม่มี `page` ใน path นี้                                                         |
| D7  | `q` ว่าง                                 | ถือว่าไม่ได้กรอง ไม่ใช่ 400                                                      | ช่องค้นหาที่ผู้ใช้ลบข้อความออกควรกลับไปแสดงทั้งหมด                                                                     |
| D8  | `details` ของ `409 PHONE_EXISTS`        | `{customer: {id, name, phone}}`                                            | ตามข้อเสนอข้อ 1 ใน #108 **ยังรอ KumPong ยืนยัน** (ดูข้อ 9)                                                         |
| D9  | route stub                              | ไม่ทำ                                                                       | 04 ตอนต้นแนะนำให้มีใน PR แรก แต่ Acceptance ของ #23 ขอแค่ schema และ #25 เขียน route จริงต่อทันที                     |

**ทดลองแล้ว (29 ธันวาคม 2026):** รันโค้ดในข้อ 5 ในสำเนาของ `main` ที่ commit `b0b94d0` — test ของ contracts ผ่าน 112 ข้อ (ใหม่ 28), typecheck ทั้ง repo และ lint ของ packages ผ่าน และลองต่อกับ `@hono/zod-openapi` แล้ว `/openapi.json` สร้างได้ เบอร์ผิดได้ `400 VALIDATION_ERROR` ชี้ที่ `phone`

## 3. ขอบเขต

**ทำ:** schema ของ 6 endpoint ใน 04 §3 (`GET`/`POST /customers`, `GET`/`PATCH /customers/:id`, `GET /customers/:id/devices`, `POST /devices`), ฟังก์ชัน normalize 2 ตัว, test, อัปเดต 04 §3

**ไม่ทำ:** endpoint และ query (#25), `/internal/search` (#26), หน้าเว็บ (#27), การแก้หรือลบอุปกรณ์ (ไม่มีใน 04 §3)

## 4. ขั้นตอน (checklist)

- [x] 1. แตก branch `feat/23-customer-schemas` จาก `main` ล่าสุด (ไม่ต้องรอ PR #112)
- [x] 2. เขียน test ตามข้อ 5.3 แล้วรัน ต้องแดง เพราะยังไม่มี schema

  ```bash
  pnpm --filter @mendwell/contracts test
  ```

- [x] 3. เขียนฟังก์ชัน normalize และ schema ตามข้อ 5.1
- [x] 4. export ใน `index.ts` ตามข้อ 5.2 แล้วรัน test อีกครั้ง ต้องเขียวทั้งหมด
- [x] 5. เพิ่มข้อความตามข้อ 5.4 ใน `docs/04-api-design.md` ใต้ตารางของ customer
- [x] 6. ตรวจทั้ง repo

  ```bash
  pnpm lint
  ```

  ```bash
  pnpm build
  ```

  ```bash
  pnpm typecheck
  ```

- [ ] 7. คนเปิด PR ชื่อ `feat(contracts): add customer and device schemas` ใส่ `Closes #23` ขอ review จาก KumPong และชี้ให้ดู D2, D4, D8

## 5. โค้ดที่เสนอ

### 5.1 Schema

**`packages/contracts/src/schemas/customer.ts`**

```ts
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
```

### 5.2 Export

`packages/contracts/src/index.ts` เพิ่มหลังบรรทัดของ `auth`:

```ts
export * from "./schemas/customer";
```

### 5.3 Test

**`packages/contracts/tests/customer.test.ts`**

```ts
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
```

### 5.4 เอกสาร

เพิ่มใต้ตาราง customer ใน `docs/04-api-design.md` §3:

```markdown
Schema อยู่ใน `packages/contracts/src/schemas/customer.ts`

- ลูกค้าเป็น `{id, name, phone, lineId, createdAt, updatedAt}` และอุปกรณ์เป็น `{id, customerId, type, brandModel, identifierNo, notes, createdAt, updatedAt}` ไม่ห่อด้วย `data`; `lineId` และ `notes` เป็น null ได้
- `GET /customers` แบ่งหน้าตาม §8 โดย `pageSize` ไม่เกิน 100 และ `q` ว่างแปลว่าไม่กรอง; `GET /customers/:id/devices` ตอบ `{data: []}` ไม่แบ่งหน้า
- `POST` ตอบ 201; `POST /devices` ที่ไม่พบลูกค้าได้ `404 NOT_FOUND`
- เบอร์ต้องเป็นเบอร์ไทย 9–10 หลัก พิมพ์มีขีด ช่องว่าง วงเล็บ หรือ `+66` ได้ และคืนตามที่พิมพ์
- เบอร์ซ้ำทั้งตอนสร้างและแก้ไขได้ `409 PHONE_EXISTS` โดย `details` เป็น `{customer: {id, name, phone}}` ของลูกค้าเดิม
- `PATCH` ต้องมีอย่างน้อย 1 ฟิลด์ และส่ง `lineId: null` เพื่อล้างค่า
```

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                          | สร้าง/แก้ | หมายเหตุ                  |
| -------------------------------------------- | ------- | ------------------------ |
| `packages/contracts/src/schemas/customer.ts` | แก้      | แทน TODO                 |
| `packages/contracts/src/index.ts`            | แก้      | 1 บรรทัด (ไฟล์ของ KumPong) |
| `packages/contracts/tests/customer.test.ts`  | สร้าง    | 28 ข้อ                    |
| `docs/04-api-design.md`                      | แก้      | §3 ส่วน customer          |

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] `schemas/customer.ts` ครอบคลุมทั้ง 6 endpoint ของ customer ใน 04 §3
- [x] `GET /customers` ตอบ `{data, page, pageSize, total}`
- [x] `081-234-5678`, `0812345678` และ `+66812345678` normalize ได้ค่าเดียวกัน
- [x] docs/04 ตรงกับ schema
- [ ] `pnpm lint`, `pnpm build`, `pnpm typecheck`, test ของ contracts และ CI ผ่าน

## 8. ข้อห้าม

- ห้าม AI เขียน/แก้โค้ดใน `apps/*/src`, `services/*/src`, `packages/*/src`, tests (ตาม `CLAUDE.md`) — **ยกเว้นไฟล์ในตารางข้อ 6** และเฉพาะเมื่อแผนนี้เป็น `status: approved`
- ห้ามแก้ `internal.ts`, `enums.ts` และ `error-codes.ts`
- ห้ามใช้ชื่อหรือเบอร์ของลูกค้าจริงใน test
- ห้าม AI commit, push หรือ merge

## 9. ความเสี่ยง / คำถามค้าง

- **D8 รอคำตอบใน #108:** เริ่มเขียนได้เลย แต่ห้าม merge จนกว่า KumPong จะยืนยัน ถ้าเลือกแบบอื่นแก้แค่ `PhoneExistsDetailsSchema` กับเอกสาร 1 บรรทัด
- **D2 ตัดสินแล้ว (29 ธันวาคม 2026):** รับเฉพาะเบอร์ไทย qonnow ถาม KumPong แล้ว
- **สำหรับ #25:** เมื่อ `q` เป็นชื่อล้วน `normalizePhone(q)` ได้ `""` ห้ามนำไปค้นแบบ "มีคำนี้อยู่" เพราะจะตรงกับลูกค้าทุกคน

---

## รายงานผล

**29 ธันวาคม 2026** — ทำขั้นที่ 1–6 ครบ ทีละขั้นโดยมี qonnow อ่านตาม ขั้นที่ 7 (commit และเปิด PR) เป็นของคน แผนที่ `approved` ถูก commit ก่อนเขียน schema (`424470e`)

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 6 ทั้งหมด โค้ดตรงกับข้อ 5 ไม่มีการแก้เพิ่ม

**ผลการตรวจ**

| ตรวจ                                        | ผล                                         |
| ------------------------------------------- | ------------------------------------------ |
| test ของ contracts ก่อนเขียน schema           | แดง 28 ข้อตามคาด (ข้อใหม่ทั้งหมด)               |
| test ของ contracts หลังเขียน                  | ผ่าน 112 ข้อ (ใหม่ 28 เดิม 84)                 |
| `pnpm lint`, `pnpm build`, `pnpm typecheck` | ผ่านทั้ง repo                                 |
| test ทั้ง repo                                | ผ่าน 351 ข้อ (รวม 112 ข้อของ contracts ข้างบน) |

**ต่างจากแผน:** ไม่มี แต่ก่อนรัน test ทั้ง repo ต้องรัน `db:migrate` กับ `mendwell_identity_test` และ `mendwell_repair_test` ในเครื่องก่อน เพราะยังไม่มีตาราง (วิธีอยู่ใน docs/02 §5.2 ข้อ 4)

**ยังไม่ได้ตรวจ:** CI และการทำงานร่วมกับ `main` หลัง #111 (branch นี้แตกก่อน #111)

**ยังค้าง:** D8 รอ KumPong ยืนยันใน #108 ห้าม merge ก่อนได้คำตอบ
