---

id: PLAN-008
title: customer — ตาราง customers/devices และ GET /internal/devices/:id
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: Claude Code
executor: qonnow หรือ Claude Code (`/execute-plan 008`)
owner: qonnow
related: [FR-11, FR-20, ADR-0002, ADR-0010, "Issue #24 (S1-07)"]
---

# PLAN-008 · customer: ตาราง customers/devices และ `GET /internal/devices/:id`

## 1. เป้าหมาย

repair เรียก `GET /internal/devices/:id` แล้วได้อุปกรณ์พร้อมลูกค้า เพื่อ snapshot ลง ticket ตอนรับเครื่อง และมีตาราง `customers` กับ `devices` ให้ #25 (CRUD) และ #26 (search) ใช้ต่อ

## 2. บริบทและการตัดสินใจ

สัญญา (`GetDeviceParamsSchema`, `GetDeviceResponseSchema`) ล็อกแล้วใน `packages/contracts/src/schemas/internal.ts` และ `service-kit` มีทุกอย่างที่ต้องใช้ งานนี้จึงแตะเฉพาะ `services/customer` และเอกสาร 1 บรรทัด

| #   | เรื่อง                        | ตัดสินใจ                                                                              | เหตุผล / ทางเลือกที่ไม่เลือก                                                                                          |
| --- | --------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| D1  | การดึงข้อมูล                   | query เดียวด้วย `innerJoin` และเลือกเฉพาะคอลัมน์ในสัญญา                                   | สองตารางอยู่ DB เดียวกันและ `customer_id` เป็น NOT NULL; `select()` ทั้งแถวเสี่ยงส่ง `notes` หรือ `phone_normalized` ออกไป |
| D2  | ไม่พบอุปกรณ์                   | service throw `AppError("NOT_FOUND")`                                               | แบบเดียวกับ `users.service.ts` (ตัวอย่างใน 02 §5.1 ให้ route เป็นคน throw ได้ผลเหมือนกัน)                                |
| D3  | สิทธิ์                         | `requireIssuer("repair")` คู่กับ `requireRole("SYSTEM")` ก่อน `.openapi()`              | ตามกติกา 02 §5.1 และ 04 §4                                                                                       |
| D4  | ลบลูกค้าที่มีอุปกรณ์               | FK แบบ `no action` ไม่ cascade                                                       | 03 §12 ไม่ให้ hard delete ลูกค้าที่มีประวัติ                                                                             |
| D5  | index                       | `identifier_normalized` (ไม่ UNIQUE), `customer_id`, และ UNIQUE ที่ `phone_normalized` | ตาม 03 §4 และ §10                                                                                               |
| D6  | ฟังก์ชัน normalize เบอร์/ทะเบียน | **ไม่ทำในงานนี้** ไปทำใน #25                                                           | endpoint นี้ค้นด้วย id อย่างเดียว ยังไม่มีที่เรียกใช้; test และ seed ใส่ค่าที่ normalize แล้วตรงๆ                                 |
| D7  | seed                        | ลูกค้า 1 ราย อุปกรณ์ 2 ชิ้น id คงที่                                                        | ก่อน #25 เสร็จยังไม่มีทางสร้างข้อมูลผ่าน API จึงต้องมีให้ลองกับ repair; ข้อมูลเต็มชุดเป็นงานของ #69                                |
| D8  | ที่อยู่ของ test                 | ไฟล์เดียวที่ `tests/contract/`                                                          | 07 §1 ให้ contract test อยู่ที่นี่ และทุกเคสใช้ helper ชุดเดียวกัน                                                          |

**id ใน seed:** ลูกค้าใช้เลขท้าย `1xx` อุปกรณ์ใช้ `2xx` เพื่อไม่ให้สับสนกับ user ของ identity (`001`–`003`)

**ทดลองแล้ว (28 ธันวาคม 2026):** รันโค้ดในข้อ 5 ในสำเนาของ repo ที่ commit `effb03f` กับ Postgres 16 — migrate (รันซ้ำได้), seed (รันซ้ำได้), test 8 ข้อ (ใหม่ 6 เดิม 2), typecheck, lint และ build ของ customer ผ่านทั้งหมด **ยังไม่ได้ลอง:** Postgres 17 ที่โปรเจคใช้จริง, CI และการเรียกจาก repair จริง

## 3. ขอบเขต

**ทำ:** ตารางและ migration, endpoint `GET /internal/devices/:id`, test, seed ขั้นต่ำ, อัปเดต `docs/sprints/next-tasks.md`

**ไม่ทำ:** endpoint ภายนอก `/customers` และ `/devices` (#25), search (#26), ฟังก์ชัน normalize (#25), schema ใน `schemas/customer.ts` (#23), client ฝั่ง repair (#32)

## 4. ขั้นตอน (checklist)

รันคำสั่งที่โฟลเดอร์นอกสุดของ repo

- [x] 1. แตก branch `feat/24-device-lookup` จาก `main` ล่าสุด (คนทำ) แล้วเตรียมเครื่อง:

  ```bash
  pnpm install
  ```

  ```bash
  pnpm setup:env
  ```

  ```bash
  pnpm db:up
  ```

  ```bash
  pnpm build:packages
  ```

- [x] 2. เขียน `src/db/schema.ts` ตามข้อ 5.1
- [x] 3. สร้าง migration แล้วอ่าน SQL: ต้องมี 1 enum, 2 ตาราง, 1 UNIQUE, 1 FK และ 2 index

  ```bash
  pnpm --filter @mendwell/customer db:generate --name add_customers_and_devices
  ```

- [x] 4. ใช้ migration กับ database dev

  ```bash
  pnpm --filter @mendwell/customer db:migrate
  ```

  แล้วใช้กับ database ของ test (Git Bash/macOS; PowerShell ดู [02 §5.2](../02-architecture.md) ข้อ 4)

  ```bash
  DATABASE_URL=postgres://mendwell:mendwell@localhost:5432/mendwell_customer_test pnpm --filter @mendwell/customer db:migrate
  ```

- [x] 5. เขียน test ตามข้อ 5.5 แล้วรัน ต้อง**แดง**ก่อน เพราะยังไม่มี route (แดง 4 เคส ส่วน 401 และ 404 ผ่านได้ตั้งแต่แรก เพราะ `createApp()` ตรวจ token และตอบ 404 ให้ path ที่ไม่มีอยู่แล้ว)

  ```bash
  pnpm --filter @mendwell/customer test
  ```

- [x] 6. เขียน `devices.service.ts` และ `devices.route.ts` ตามข้อ 5.2–5.3 แล้ว mount ใน `app.ts` ตามข้อ 5.4 รัน test อีกครั้งต้องเขียวทั้งหมด
- [x] 7. เขียน `src/db/seed.ts` ตามข้อ 5.6 แล้วรันสองครั้ง ต้องไม่ error และข้อมูลไม่ซ้ำ

  ```bash
  pnpm --filter @mendwell/customer db:seed
  ```

- [x] 8. แก้ `docs/sprints/next-tasks.md` หัวข้อ "ยังไม่มี" ให้ระบุว่า customer มีตารางและ `/internal/devices/:id` แล้ว
- [x] 9. ตรวจทั้ง repo

  ```bash
  pnpm lint
  ```

  ```bash
  pnpm typecheck
  ```

  ```bash
  pnpm build
  ```

- [ ] 10. คนเปิด PR ชื่อ `feat(customer): add internal device lookup` ใส่ `Closes #24` และขอ review จาก KumPong ต้อง commit โฟลเดอร์ `services/customer/drizzle/` **รวม `meta/`** ไม่งั้น CI จะไม่สร้างตาราง

## 5. โค้ดที่เสนอ

### 5.1 ตาราง

**`services/customer/src/db/schema.ts`**

```ts
// Tables of customer - docs/03-database.md section 4
import { DeviceTypeSchema } from "@mendwell/contracts";
import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const deviceType = pgEnum("device_type", DeviceTypeSchema.enum);

export const customers = pgTable("customers", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  /** As typed, for display. */
  phone: text().notNull(),
  /** Digits only, +66 becomes 0. */
  phoneNormalized: text("phone_normalized").notNull().unique(),
  lineId: text("line_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const devices = pgTable(
  "devices",
  {
    id: uuid().primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    type: deviceType().notNull(),
    brandModel: text("brand_model").notNull(),
    /** Licence plate or serial number as typed, for display. */
    identifierNo: text("identifier_no").notNull(),
    /** Lowercase without spaces and dashes. Not unique: a vehicle can change owner. */
    identifierNormalized: text("identifier_normalized").notNull(),
    notes: text(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("devices_identifier_normalized_idx").on(table.identifierNormalized),
    index("devices_customer_id_idx").on(table.customerId),
  ],
);
```

### 5.2 Service

**`services/customer/src/modules/devices/devices.service.ts`**

```ts
// customer/devices service - docs/04-api-design.md
import type { GetDeviceResponse } from "@mendwell/contracts";
import { AppError } from "@mendwell/service-kit";
import { eq } from "drizzle-orm";
import { db } from "../../db/index";
import { customers, devices } from "../../db/schema";

/** The device and its owner, as repair snapshots them onto a new ticket. */
export async function getDeviceWithCustomer(id: string): Promise<GetDeviceResponse> {
  const [row] = await db
    .select({
      id: devices.id,
      type: devices.type,
      brandModel: devices.brandModel,
      identifierNo: devices.identifierNo,
      customer: { id: customers.id, name: customers.name, phone: customers.phone },
    })
    .from(devices)
    .innerJoin(customers, eq(devices.customerId, customers.id))
    .where(eq(devices.id, id));
  if (!row) throw new AppError("NOT_FOUND", "Device not found / ไม่พบอุปกรณ์");
  return row;
}
```

### 5.3 Route

**`services/customer/src/modules/devices/devices.route.ts`**

```ts
// customer/devices route - docs/04-api-design.md
import { createRoute } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { createRouter, requireIssuer, requireRole } from "@mendwell/service-kit";
import { getDeviceWithCustomer } from "./devices.service";

const getDeviceRoute = createRoute({
  method: "get",
  path: "/internal/devices/{id}",
  request: { params: GetDeviceParamsSchema },
  responses: {
    200: {
      description: "Device with its customer / อุปกรณ์พร้อมลูกค้า",
      content: { "application/json": { schema: GetDeviceResponseSchema } },
    },
    404: {
      description: "Device not found / ไม่พบอุปกรณ์",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

export const devicesRouter = createRouter();
devicesRouter.use("/internal/devices/*", requireIssuer("repair"), requireRole("SYSTEM"));

devicesRouter.openapi(getDeviceRoute, async (c) => {
  const { id } = c.req.valid("param");
  return c.json(await getDeviceWithCustomer(id), 200);
});
```

### 5.4 Mount

`services/customer/src/app.ts` เพิ่ม import และบรรทัดสุดท้าย:

```ts
import { devicesRouter } from "./modules/devices/devices.route";

app.route("/", devicesRouter);
```

### 5.5 Test

**`services/customer/tests/contract/internal-devices.test.ts`**

```ts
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
```

### 5.6 Seed

**`services/customer/src/db/seed.ts`**

```ts
// Demo data - docs/03-database.md section 13
import { db, pool } from "./index";
import { customers, devices } from "./schema";

const CUSTOMER_ID = "00000000-0000-4000-8000-000000000101";

// Fixed ids, so the seeds of other services can refer to the same devices
await db
  .insert(customers)
  .values({
    id: CUSTOMER_ID,
    name: "Demo Customer",
    phone: "081-000-0001",
    phoneNormalized: "0810000001",
  })
  .onConflictDoNothing();

await db
  .insert(devices)
  .values([
    {
      id: "00000000-0000-4000-8000-000000000201",
      customerId: CUSTOMER_ID,
      type: "VEHICLE",
      brandModel: "Honda Click 125i",
      identifierNo: "1กข 1234",
      identifierNormalized: "1กข1234",
    },
    {
      id: "00000000-0000-4000-8000-000000000202",
      customerId: CUSTOMER_ID,
      type: "COMPUTER",
      brandModel: "Demo Laptop 14",
      identifierNo: "SN-DEMO-0001",
      identifierNormalized: "sndemo0001",
    },
  ])
  .onConflictDoNothing();

await pool.end();
```

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                                         | สร้าง/แก้ | หมายเหตุ                     |
| ----------------------------------------------------------- | ------- | --------------------------- |
| `services/customer/src/db/schema.ts`                        | แก้      | แทน TODO                    |
| `services/customer/src/db/seed.ts`                          | แก้      | แทน TODO                    |
| `services/customer/src/modules/devices/devices.service.ts`  | แก้      | แทน TODO                    |
| `services/customer/src/modules/devices/devices.route.ts`    | แก้      | แทน TODO                    |
| `services/customer/src/app.ts`                              | แก้      | import และ mount            |
| `services/customer/tests/contract/internal-devices.test.ts` | สร้าง    | 6 เคส                       |
| `services/customer/drizzle/**`                              | สร้าง    | จาก `db:generate` ห้ามเขียนมือ |
| `docs/sprints/next-tasks.md`                                | แก้      | 1 บรรทัด                     |

`devices.schema.ts` ปล่อยเป็น TODO ไว้ เพราะ schema ของ endpoint นี้มาจาก `contracts`

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] migration มีตาราง constraint และ index ครบตาม 03 §4 และ §10 และรัน `db:generate` ซ้ำได้ "No schema changes"
- [x] พบอุปกรณ์ → 200 และ body มีเฉพาะ field ในสัญญา (ไม่มี `notes`, `phone_normalized`)
- [x] ไม่พบ → 404 `NOT_FOUND`; id ไม่ใช่ uuid → 400
- [x] ไม่มี internal JWT → 401; `iss` ไม่ใช่ `repair` หรือ role ไม่ใช่ `SYSTEM` → 403
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm build`, test ของ customer และ CI ผ่าน (รอ CI อย่างเดียว ดูรายงานผล)

## 8. ข้อห้าม

- ห้าม AI เขียน/แก้โค้ดใน `apps/*/src`, `services/*/src`, `packages/*/src`, tests (ตาม `CLAUDE.md`) — **ยกเว้นไฟล์ใน `services/customer` ที่อยู่ในตารางข้อ 6** และเฉพาะเมื่อแผนนี้เป็น `status: approved`
- ห้ามแก้ `packages/contracts` และ `packages/service-kit` ถ้าติดให้หยุดแล้วถาม KumPong
- ห้ามใช้ `db:push` และห้ามแก้ไฟล์ migration ที่ merge แล้ว
- ห้ามใช้ชื่อหรือเบอร์ของลูกค้าจริงใน test และ seed
- ห้าม AI commit, push หรือ merge

## 9. ความเสี่ยง / คำถามค้าง

- **ใครลงมือ:** docs/05 และ docs/09 ให้คนในทีมเขียนโค้ดแอปเอง ถ้า Bon จะเขียนเอง ให้ใช้ข้อ 5 เป็นตัวอย่างและไม่ต้องเปลี่ยน status ถ้าจะให้ AI ทำ ให้คนเปลี่ยนเป็น `approved` ก่อน
- **seed (D7)** ไม่อยู่ใน Acceptance ของ #24 ตัดออกได้โดยไม่กระทบเกณฑ์ผ่าน แต่จะไม่มีข้อมูลให้ลองจนกว่า #25 เสร็จ
- **id ใน seed:** #69 จะรวมข้อมูลตัวอย่างข้าม service ถ้า KumPong มีช่วงเลขในใจแล้ว ให้เปลี่ยนก่อน merge
- **#15 ยังเปิดอยู่** ควรตั้งเครื่องให้ครบก่อนเริ่ม ส่วนคำถามเรื่องสัญญา 6 ข้อที่ร่างไว้ไม่กระทบงานนี้

---

## รายงานผล

**29 ธันวาคม 2026** — ทำขั้นที่ 1–9 ครบ ทีละขั้นโดยมี qonnow อ่านตาม ขั้นที่ 10 (commit และเปิด PR) เป็นของคน

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 6 ทั้งหมด โค้ดตรงกับข้อ 5 ไม่มีการแก้เพิ่ม

**ผลการตรวจ**

| ตรวจ                                               | ผล                            |
| -------------------------------------------------- | ----------------------------- |
| `pnpm lint`, `pnpm build`, `pnpm typecheck`        | ผ่านทั้ง repo                    |
| test ของ customer                                  | ผ่าน 8 ข้อ (ใหม่ 6 เดิม 2)        |
| test ของ packages, web และ service อื่น              | ผ่านทั้งหมด                      |
| `db:migrate` และ `db:seed` รันซ้ำ                    | ผ่าน ข้อมูลไม่ซ้ำ                  |
| `db:generate` ซ้ำ                                   | No schema changes             |
| เรียก API ผ่าน server จริงด้วย token ของ repair        | 200 ข้อมูลครบ; ไม่มี token ได้ 401 |
| ลบ `requireIssuer`/`requireRole` หรือส่ง `notes` เพิ่ม | test แดงตามคาด (คืนค่าเดิมแล้ว)   |

**ต่างจากแผน**

- ขั้นที่ 5: แผนเดิมบอกว่ามีแค่เคส 401 ที่ผ่านก่อนเขียน route แต่เคส 404 ก็ผ่านด้วย แก้ข้อความแล้ว
- ขั้นที่ 8: `next-tasks.md` แก้ 2 บรรทัด คือเพิ่มว่า customer มีอะไรแล้ว และแก้ "ยังไม่มี" ต่อจากข้อความที่ #110 แก้ไว้

**ยังไม่ได้ตรวจ:** CI, Postgres 17 (ทดลองกับ 16) และการเรียกจาก repair จริง (รอ #32)

**แก้หลัง review ของ #112 (29 ธันวาคม 2026):** ตั้งชื่อ index ให้ลงท้าย `_idx` เหมือน repair และสร้าง migration 0000 ใหม่ จากนั้นล้าง `mendwell_customer_test` แล้ว migrate ทั้ง test และ dev ด้วย Postgres 17 ผ่าน และ test ทั้ง repo ผ่าน 329 ข้อ
