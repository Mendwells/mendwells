# 02 · Architecture

Mendwell เป็น **microservices ที่เก็บใน repo เดียว** (monorepo ของหลาย service) — เหตุผลและข้อแลกเปลี่ยนอยู่ที่ [ADR-0009](adr/0009-microservices-boundaries.md)

## 1. Tech Stack

| Layer                 | เทคโนโลยี                                             | สถานะ    | หมายเหตุ                                                           |
| --------------------- | ---------------------------------------------------- | -------- | ----------------------------------------------------------------- |
| Frontend              | **Next.js (App Router) + TypeScript** + Tailwind CSS | 🔒 ล็อก   | `apps/web`                                                        |
| Backend (ทุก service)  | **Hono + TypeScript**                                | 🔒 ล็อก   | รันบน Node.js ด้วย `@hono/node-server`                              |
| Database              | PostgreSQL 17 — **หนึ่ง database ต่อหนึ่ง service**       | ปรับ      | ([ADR-0010](adr/0010-database-per-service.md))                    |
| ORM                   | Drizzle ORM + drizzle-kit                            | คงไว้     | migration ของแต่ละ service อยู่ใน `services/<name>/drizzle/`         |
| Validation / API docs | Zod + `@hono/zod-openapi` + Scalar                   | ปรับ      | แต่ละ service มี `/docs` ของตัวเอง                                   |
| Auth                  | `hono/jwt` + `@node-rs/argon2`                       | เพิ่ม      | session cookie (ผู้ใช้ ↔ gateway) + internal JWT (service ↔ service) |
| Lint/Format           | Biome                                                | เพิ่ม      | [ADR-0005](adr/0005-biome.md)                                     |
| Testing               | Vitest, Playwright                                   | ปรับ      | [07](07-testing-strategy.md)                                      |
| Package manager       | pnpm workspaces                                      | เพิ่ม      | [ADR-0001](adr/0001-monorepo-pnpm.md)                             |
| File storage          | S3-compatible (MinIO ตอน dev)                        | เพิ่ม      | [ADR-0007](adr/0007-attachment-storage.md)                        |
| DevOps                | Docker, Compose, GitHub Actions, GHCR                | คงไว้+เพิ่ม | [08](08-cicd-and-git-workflow.md)                                 |

**ข้อเสนอฝั่ง UI (ยังไม่ล็อก — ตัดสินใจตอนเริ่ม Sprint 1):** shadcn/ui, TanStack Query, react-hook-form + `@hookform/resolvers/zod`

## 2. ภาพรวมระบบ

```mermaid
flowchart LR
  C([Customer<br/>มือถือ]) -->|สแกน QR /track/token| W
  S([Staff / Technician / Admin]) --> W
  W[Next.js web<br/>apps/web] -->|/api/* rewrite| G

  subgraph Backend
    G[gateway :3001<br/>auth · routing · rate limit · composition]
    G --> ID[identity :3101]
    G --> CU[customer :3102]
    G --> RE[repair :3103]
    G --> IN[inventory :3104]
    G --> ME[media :3105]
    RE -->|ลูกค้า/อุปกรณ์| CU
    RE -->|ราคา/ตัดสต็อก| IN
  end

  ID --> D1[(identity DB)]
  CU --> D2[(customer DB)]
  RE --> D3[(repair DB)]
  IN --> D4[(inventory DB)]
  ME --> D5[(media DB)]
  ME --> S3[(S3 / MinIO)]
```

ลูกศรทุกเส้นเป็น HTTP/JSON แบบ synchronous ([ADR-0009](adr/0009-microservices-boundaries.md): ไม่มี message broker ใน MVP) และ **ไม่มีวงจร** (ไม่มี service ที่เรียกกลับขึ้นไปหา service ที่เรียกตัวเอง)

## 3. Services

| Service       | พอร์ต dev | รับผิดชอบ                                                                                                                                     | เจ้าของข้อมูล                                     | เรียก service อื่น     | Owner   |
| ------------- | :------: | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------- | ------- |
| **gateway**   |   3001   | จุดเข้าเดียวจากภายนอก: ตรวจ session cookie, ออก internal JWT, route ไป service, rate limit, **ประกอบข้อมูลข้าม service** (history, public portal) | — (ไม่มี DB)                                     | ทุก service          | KumPong |
| **identity**  |   3101   | ผู้ใช้ (STAFF/TECHNICIAN/ADMIN), login/logout, ออก session JWT                                                                                 | users                                          | —                   | KumPong |
| **customer**  |   3102   | ลูกค้า, อุปกรณ์, ค้นด้วยเบอร์/ทะเบียน/Serial                                                                                                        | customers, devices                             | —                   | qonnow  |
| **repair**    |   3103   | **ใบรับซ่อม + state machine + ใบเสนอราคา + saga การอนุมัติ + public portal API**                                                                 | repair_tickets, status logs, quotations, items | customer, inventory | KumPong |
| **inventory** |   3104   | อะไหล่, stock ledger, **ตัดสต็อกแบบ idempotent**                                                                                               | parts, stock_movements, stock_deductions       | —                   | qonnow  |
| **media**     |   3105   | รูปถ่ายงานซ่อม: อัปโหลด, เก็บ S3, presigned URL                                                                                                  | attachments (metadata)                         | —                   | SaBo4K  |

**ทำไมเส้นแบ่งอยู่ตรงนี้:** ticket กับ quotation ผูกกันด้วย state machine (สถานะ ticket ขึ้นกับสถานะใบเสนอราคา) จึงอยู่ **service เดียวกัน** (`repair`) เพื่อให้การเปลี่ยนสถานะเป็น ACID transaction ในตัวเอง ส่วนสต็อกเป็นข้อมูลที่ถูกใช้โดยหลายเรื่อง (ใบเสนอราคา, การรับของเข้า) จึงแยกเป็นของตัวเอง — ข้อแลกเปลี่ยนคือขั้น "อนุมัติ → ตัดสต็อก" ข้าม service ต้องใช้ saga ([04 §5](04-api-design.md))

**media เป็น optional:** ถ้าเวลาไม่พอ ตัดทั้ง service ได้โดยไม่กระทบ flow หลัก (portal แสดงโดยไม่มีรูป)

## 4. Repository Layout

```text
mendwell/
├── apps/web/                    # Next.js (staff dashboard + public portal)
│   └── src/app/{(staff),(public)/track/[token]}
├── services/
│   ├── gateway/                 # src/{middlewares,routes}
│   ├── identity/                # src/{db,modules/{auth,users}}
│   ├── customer/                # src/{db,modules/{customers,devices,search}}
│   ├── repair/                  # src/{db,modules/{tickets,quotations,approval,public},clients,jobs,lib}
│   ├── inventory/               # src/{db,modules/{parts,stock,deductions}}
│   └── media/                   # src/{db,modules/attachments,lib}
├── packages/
│   ├── contracts/               # Zod schemas, enums, state machine, error codes (ใช้ร่วม web + ทุก service)
│   └── service-kit/             # โค้ดที่ทุก service ใช้ซ้ำ: app factory, env, errors, internal-auth, service client
├── docker/                      # service.Dockerfile (ตัวเดียวทุก service), postgres/init.sql
├── docs/ · assets/ · scripts/ · .github/
```

โครงภายในทุก service เหมือนกัน (เรียนรู้ครั้งเดียวใช้ได้ทุกที่):

```text
services/<name>/
├── src/
│   ├── index.ts        # start server เท่านั้น
│   ├── app.ts          # ประกอบ Hono app — export app (เทสต์ด้วย app.request())
│   ├── env.ts          # parse env ด้วย Zod ตอน boot
│   ├── db/             # index.ts · schema.ts · seed.ts   (เฉพาะ service ที่มี DB)
│   └── modules/<m>/    # <m>.route.ts · <m>.schema.ts · <m>.service.ts
├── tests/              # integration tests
├── drizzle/            # migration ที่ generate แล้ว (commit)
├── drizzle.config.ts · tsup.config.ts · vitest.config.ts · .env.example
```

## 5. Layering ภายใน service

```text
route (.route.ts)      แปลง HTTP ↔ ฟังก์ชัน: validate ด้วย Zod, ตรวจ role, เรียก service, ตอบ JSON
   ▼
service (.service.ts)  business logic + Drizzle transaction  ← ที่เดียวที่ "ตัดสินใจ"
   ▼
db (Drizzle) / clients  query ของตัวเอง หรือเรียก service อื่นผ่าน typed client
```

กฎ:

1. **route ห้ามมี business logic**
2. **service รับ/คืนข้อมูลธรรมดา** ไม่รู้จัก `Context` ของ Hono → เทสต์ได้โดยไม่ต้องยิง HTTP
3. กฎที่เป็นฟังก์ชันบริสุทธิ์ (state machine, คิดเงิน) แยกเป็น pure function — state machine อยู่ใน `packages/contracts` เพื่อให้ web ใช้ซ่อน/โชว์ปุ่มตามสถานะได้ด้วย
4. **ทุกการเขียนที่แตะหลายตารางใน service เดียว ต้องอยู่ใน `db.transaction()`** — ข้าม service ห้ามคิดว่ามี transaction (ใช้ saga)
5. **ห้าม query DB ของ service อื่น และห้ามมี foreign key ข้าม service** — เรียกผ่าน API เท่านั้น
6. การเรียก service อื่นต้องผ่าน `service-client` (timeout, retry เฉพาะ idempotent, ส่งต่อ `X-Request-Id`, แปลง error)
7. ตรวจ env ด้วย Zod ตอน boot ถ้าผิดให้ crash ทันที

### 5.1 เขียน route บน `service-kit`

`createApp()` ใน `app.ts` เตรียมให้แล้ว: request id, access log, error envelope, `GET /health`, `/docs` กับ `/openapi.json` (ปิดใน production) และการตรวจ internal JWT **ทุก path ยกเว้น `/health` และเอกสารสองเส้นนี้** เจ้าของ service จึงเขียนแค่ 3 ที่

| ต้องเขียน                                                                  | ไม่ต้องเขียน (service-kit ทำให้)                                     |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| schema ใน `packages/contracts` (ของ internal API มีแล้ว)                   | แปลง Zod error เป็น `400 VALIDATION_ERROR`                        |
| route ใน `modules/<ชื่อ>/<ชื่อ>.route.ts` พร้อม `requireIssuer`/`requireRole` | ตรวจลายเซ็นและอายุของ internal JWT (ไม่ผ่าน → 401)                   |
| `app.route("/", <ชื่อ>Router)` ใน `app.ts`                                 | แปลง `AppError` เป็น envelope, ใส่ `X-Request-Id`, เขียน access log |

ตัวอย่าง (ตรงกับ `packages/service-kit/tests/recipe.test.ts` ซึ่งรันใน CI ถ้าแก้ให้แก้ทั้งสองที่):

```ts
// services/customer/src/modules/devices/devices.route.ts
import { createRoute } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { AppError, createRouter, requireIssuer, requireRole } from "@mendwell/service-kit";
import { findDevice } from "./devices.service";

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

export const devicesRouter = createRouter();
devicesRouter.use("/internal/devices/*", requireIssuer("repair"), requireRole("SYSTEM"));
devicesRouter.openapi(getDevice, async (c) => {
  const { id } = c.req.valid("param"); // wrong id -> 400 VALIDATION_ERROR
  const device = await findDevice(id);
  if (!device) throw new AppError("NOT_FOUND", "Device not found"); // -> 404 envelope
  return c.json(device, 200);
});

// services/customer/src/app.ts
app.route("/", devicesRouter);
```

กติกา:

- สร้าง router ด้วย `createRouter()` เสมอ ไม่ใช่ `new OpenAPIHono()` เพื่อให้ validation error เป็น envelope เดียวกันไม่ว่าจะ mount ที่ไหน
- `app.use()` / `router.use()` มีผลเฉพาะกับ route ที่ลงทะเบียน **หลัง** บรรทัดนั้น จึงต้องเขียน `requireIssuer`/`requireRole` ก่อน `.openapi()`
- `/internal/*` ใช้ `requireIssuer(<service ที่เรียก>)` ตามคอลัมน์ "เรียกโดย" ของ [04 §4](04-api-design.md) คู่กับ `requireRole("SYSTEM")`; route ของพนักงานใช้ `requireRole("ADMIN", "STAFF", …)` ตาม [04 §1](04-api-design.md)
- body ที่ต้องส่งมาเสมอให้ใส่ `required: true` ใน `request.body` ไม่งั้น request ที่ไม่มี body จะผ่าน validation
- ผู้เรียกคือใครดูที่ `c.var.internal` (`iss`, `sub`, `role`, `rid`)
- เรียก service อื่นด้วย `createServiceClient({ service, caller, baseUrl, secret })` แล้วส่ง `schema` จาก contracts กับ `requestId: c.var.requestId` ทุกครั้ง; GET ถูก retry ให้เอง ส่วน POST ใส่ `idempotent: true` ได้เฉพาะ endpoint ที่ [04 §4](04-api-design.md) ระบุว่า idempotent; ค่าที่มาจากผู้ใช้ใน path ต้องผ่าน `encodeURIComponent()`
- **ห้ามแก้ `packages/service-kit` เอง** ถ้าขาดความสามารถใดให้เปิด Issue หา KumPong บอกว่าต้องการทำอะไร

### 5.2 เพิ่มตารางและ migration ใน service

✅ ทุกคำสั่งในหัวข้อนี้ทดลองรันแล้วกับ `customer` ใน clone ใหม่บน Windows เมื่อ 2026-12-15 (PLAN-007) โดยใช้ตารางทดลองและ Postgres container แยก คำสั่งที่ต่างกันระหว่าง shell ลองทั้ง PowerShell และ Git Bash เปลี่ยน `customer` เป็น service ของตัวเอง และรันที่โฟลเดอร์นอกสุดของ repo โดยเปิด `pnpm db:up` ไว้ ถ้าไม่ได้เปิด `pnpm dev` ให้รัน `pnpm build:packages` ก่อนหนึ่งครั้ง

**1) แก้ `services/customer/src/db/schema.ts`** ให้ตรงกับ [03](03-database.md):

```ts
import { DeviceTypeSchema } from "@mendwell/contracts";
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Use .enum, not .options: .options does not pass typecheck
export const deviceType = pgEnum("device_type", DeviceTypeSchema.enum);

export const notes = pgTable("notes", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull().unique(),
  type: deviceType().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
```

**2) สร้างไฟล์ migration แล้วอ่าน SQL ที่ได้ก่อนใช้**

```bash
pnpm --filter @mendwell/customer db:generate --name add_notes
```

ได้ `services/customer/drizzle/0000_add_notes.sql` กับโฟลเดอร์ `drizzle/meta/`

**3) ใช้กับ database dev**

```bash
pnpm --filter @mendwell/customer db:migrate
```

รันซ้ำได้ จะทำเฉพาะ migration ที่ยังไม่เคยใช้

**4) ใช้กับ database ของ test** — `db:migrate` ใช้ `DATABASE_URL` จาก environment ก่อน `.env` จึงชี้ไป `_test` ได้ ถ้าข้ามขั้นนี้ test จะล้มด้วย `relation "notes" does not exist`

PowerShell (ต้องลบตัวแปรหลังใช้ ไม่งั้นคำสั่งถัดไปจะยังชี้ไป `_test`):

```powershell
$env:DATABASE_URL = "postgres://mendwell:mendwell@localhost:5432/mendwell_customer_test"
pnpm --filter @mendwell/customer db:migrate
Remove-Item Env:DATABASE_URL
```

Git Bash:

```bash
DATABASE_URL=postgres://mendwell:mendwell@localhost:5432/mendwell_customer_test pnpm --filter @mendwell/customer db:migrate
```

**5) เขียน test ที่ `services/customer/tests/integration/`** ล้างตารางก่อนทุก test ([07 §3](07-testing-strategy.md)):

```ts
import { sql } from "drizzle-orm";
import { afterAll, beforeEach, expect, it } from "vitest";
import { db, pool } from "../../src/db/index";
import { notes } from "../../src/db/schema";

beforeEach(() => db.execute(sql`TRUNCATE ${notes} RESTART IDENTITY CASCADE`));
afterAll(() => pool.end());

it("stores a note", async () => {
  await db.insert(notes).values({ title: "first", type: "PHONE" });
  expect(await db.select().from(notes)).toMatchObject([{ title: "first", type: "PHONE" }]);
});
```

```bash
pnpm --filter @mendwell/customer test
```

test ใช้ `mendwell_customer_test` เองเสมอ ไม่แตะ database dev (`vitest.config.ts`)

**6) ข้อมูลตัวอย่าง** เขียนใน `src/db/seed.ts` ให้รันซ้ำได้ โดยใช้ id คงที่ ([03 §13](03-database.md)) กับ `.onConflictDoNothing()` และปิดท้ายด้วย `await pool.end()`:

```bash
pnpm --filter @mendwell/customer db:seed
```

**7) Commit** `schema.ts`, `seed.ts`, test และ **ทั้งโฟลเดอร์ `services/customer/drizzle/` รวม `meta/`** เพราะ CI รัน `db:migrate` เฉพาะ service ที่มีโฟลเดอร์นี้ ถ้าลืม commit ตารางจะไม่ถูกสร้างใน CI

ถ้าแก้ตารางภายหลัง ให้แก้ `schema.ts` แล้วทำข้อ 2–4 ใหม่ จะได้ไฟล์ `0001_...` เพิ่ม **ห้ามแก้ไฟล์ migration ที่ merge แล้ว**

ที่พลาดบ่อย:

- **ห้ามมี foreign key หรือ migration ที่อ้างตารางของ service อื่น** ([ADR-0010](adr/0010-database-per-service.md)) เก็บแค่ id แล้วเรียกผ่าน API
- **อย่าใช้ `db:push` กับ database ที่จะใช้ `db:migrate`** — `db:push` สร้างตารางโดยไม่จดว่าใช้ migration ไหนแล้ว `db:migrate` ครั้งถัดไปจึงล้ม ถ้าพลาดไปแล้วให้ล้าง database dev ตัวนั้น (**ข้อมูลใน database นั้นหายหมด**) แล้วรัน `db:migrate` กับ `db:seed` ใหม่:

  ```bash
  docker compose exec postgres psql -U mendwell -d postgres -c "DROP DATABASE mendwell_customer WITH (FORCE)" -c "CREATE DATABASE mendwell_customer"
  ```

- **ระบุ `--filter` เสมอ** — `pnpm db:migrate` จากรากล้มเมื่อมี service ที่ยังไม่มี migration ส่วน `pnpm db:generate` จากรากสร้างโฟลเดอร์ `drizzle/` เปล่าให้ทุก service

## 6. Gateway และความปลอดภัยระหว่าง service

```mermaid
sequenceDiagram
  participant B as Browser
  participant G as gateway
  participant S as repair (ตัวอย่าง)
  B->>G: GET /api/v1/tickets (cookie mw_session)
  G->>G: verify session JWT (JWT_SECRET) → userId, role
  G->>G: ออก internal JWT อายุ 60 วินาที (INTERNAL_JWT_SECRET)<br/>claims: iss=gateway, sub, role, rid
  G->>S: GET /tickets + Authorization: Bearer <internal> + X-Request-Id
  S->>S: internalAuth() verify → ตรวจ role ตามกติกาของ route
  S-->>G: 200 JSON
  G-->>B: 200 JSON
```

- Service ภายใน **ไม่ควรเปิดสู่สาธารณะ** (ใน compose ไม่ publish port; ถ้า PaaS ไม่มี private network ก็ยังปลอดภัยพอด้วย internal JWT แต่ควรจำกัดการเข้าถึงเพิ่ม)
- การเรียกระหว่าง service (เช่น repair → inventory) ใช้ internal JWT ที่ service นั้นเซ็นเอง (`iss=repair`, `role=SYSTEM`)
- Route `/public/*` ไม่มี session — gateway ใส่ `sub=public`, `role=PUBLIC` และ service ตรวจ `public_token` เอง
- Claims ของ internal JWT (ต้องครบทั้ง 6 ตัว ขาดตัวใดได้ 401):

  | Claim  | ผู้ใช้ที่ล็อกอิน (gateway)          | ไม่ล็อกอิน: `/public/*`, `/auth/login` (gateway) | service → service             |
  | ------ | ---------------------------- | --------------------------------------------- | ----------------------------- |
  | `iss`  | `gateway`                    | `gateway`                                     | ชื่อ service ผู้เรียก เช่น `repair` |
  | `sub`  | user id                      | `public`                                      | ชื่อ service เดียวกับ `iss`       |
  | `role` | `ADMIN`/`STAFF`/`TECHNICIAN` | `PUBLIC`                                      | `SYSTEM`                      |
  | `rid`  | request id                   | request id                                    | request id                    |
  | `iat`  | เวลาที่ออก (วินาที)              | เหมือนกัน                                       | เหมือนกัน                       |
  | `exp`  | `iat + 60`                   | เหมือนกัน                                       | เหมือนกัน                       |

  `requireRole()` ไม่ให้ `PUBLIC` และ `SYSTEM` ผ่าน เว้นแต่ route ระบุไว้เอง
- ใช้ HS256 + secret ร่วมกันใน MVP; ทางเลือกในอนาคต: คีย์คู่ (ES256) ให้ identity เซ็น gateway ตรวจด้วย public key ([ADR-0009](adr/0009-microservices-boundaries.md))

## 7. ความทนทานต่อความล้มเหลว (Failure modes)

| ถ้าตัวนี้ล่ม   | ผลต่อผู้ใช้                      | พฤติกรรมที่ต้องการ                                                                            |
| --------- | ---------------------------- | ----------------------------------------------------------------------------------------- |
| identity  | ล็อกอินใหม่ไม่ได้                 | คนที่ล็อกอินอยู่ใช้ต่อได้ (gateway verify cookie เอง)                                              |
| customer  | สร้าง ticket ใหม่/ค้นลูกค้าไม่ได้   | ticket เดิมดูได้ปกติ (ข้อมูลลูกค้าถูก snapshot ไว้ใน ticket) · ตอบ `503 UPSTREAM_UNAVAILABLE`       |
| inventory | ทำ/ส่งใบเสนอราคาไม่ได้, อนุมัติค้าง | ใบอยู่สถานะ `APPROVING` แล้ว reconciler ทำต่อเมื่อ inventory กลับมา · portal แสดง "กำลังดำเนินการ" |
| media     | ไม่เห็นรูป                      | portal/หน้า staff แสดงต่อโดยไม่มีรูป (degrade gracefully)                                      |
| repair    | ใช้งานหลักไม่ได้                 | health check ที่ gateway ชัดเจน, ตอบ `503`                                                   |

ทุกการเรียกข้าม service ต้องมี timeout (ค่าเริ่มต้น 3 วินาที) และ retry เฉพาะคำสั่งที่ idempotent

## 8. Frontend และการเชื่อม API

- **Same-origin proxy:** `next.config.ts` ใช้ `rewrites()` ส่ง `/api/*` → `API_URL` (gateway) ทำให้ cookie เป็นของโดเมน web โดเมนเดียว ไม่ต้องตั้ง CORS/`SameSite=None`; Next อ่าน `API_URL` ตอน `next build` แล้วเก็บไว้ จึงต้องตั้งค่าก่อน build
- Web รู้จักแค่ gateway — **ไม่รู้ว่ามีกี่ service**
- **Portal (`/track/[token]`)** ใช้ Server Component ดึงข้อมูลตอนโหลด + Client Component สำหรับ polling/ปุ่มอนุมัติ
- **Dashboard** เป็น client-heavy; ป้องกันด้วย `apps/web/src/proxy.ts` ที่เช็ค cookie (Next.js 16 เปลี่ยนชื่อจาก `middleware.ts`)
- **Type-safe contract:** ทุก request/response ที่ web เรียกนิยามด้วย Zod ใน `packages/contracts`; web มี client ของตัวเองที่ `apps/web/src/lib/api-client.ts` ซึ่ง parse response ด้วย schema นั้นและแปลง error envelope เป็น `ApiError` — ไม่ใช้ Hono RPC ([ADR-0002](adr/0002-api-contract.md))
- **web import ค่าและ type จาก `@mendwell/contracts` ได้ทั้งใน Server และ Client Component** (ทดลองแล้วกับ `next dev` และ production build) โดย `pnpm dev` และ `pnpm build` build packages ให้เอง ถ้าใช้ `pnpm dev:web`, `pnpm typecheck` หรือ `pnpm test` ใน clone ใหม่หรือหลัง `git pull` ให้รัน `pnpm build:packages` ก่อน

## 9. Conventions ร่วม

| เรื่อง           | ข้อตกลง                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Error envelope | `{ "error": { "code": "INVALID_TRANSITION", "message": "...", "details": {}, "requestId": "..." } }` — service ทุกตัวใช้ตัวเดียวกันจาก `service-kit` ([04 §7](04-api-design.md))                                                                                                                                                                                                                                                                                       |
| Correlation    | ทุก request มี `X-Request-Id` — **gateway สร้างใหม่เสมอ ไม่ใช้ค่าจากภายนอก**; service ภายในใช้ค่าที่ส่งมา (ถ้ารูปแบบไม่ถูกจะสร้างใหม่) แล้วส่งต่อทุก hop และใส่ใน log ทุกบรรทัด                                                                                                                                                                                                                                                                                                           |
| Health         | `GET /health` ทุก service ไม่ต้องมี JWT: `200 {"status":"ok","service":"customer","db":"up"}` หรือ `503 {"status":"error","service":"customer","db":"down"}` เมื่อ database ไม่ตอบภายใน 2 วินาที; gateway ไม่มี key `db` — gateway รวมสถานะทุก service ที่ `GET /health/all`: `{"status":"ok"\|"degraded","services":{"customer":{"status":"ok"\|"error"\|"down","db":"up"}}}` ตอบ 200 เมื่อทุกตัว `ok` นอกนั้น 503 (`error` = service ตอบแต่ database ล่ม, `down` = ติดต่อ service ไม่ได้) |
| ID             | `uuid` (`defaultRandom()`); ลูกค้าเห็นเฉพาะ `ticket_code` และ `public_token`                                                                                                                                                                                                                                                                                                                                                                                        |
| เงิน            | `numeric(12,2)` ใน DB, คำนวณเป็นสตางค์ในโค้ด ([ADR-0006](adr/0006-money-handling.md))                                                                                                                                                                                                                                                                                                                                                                               |
| เวลา           | `timestamptz`, ส่งออกเป็น ISO-8601 UTC                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Naming         | ไฟล์ `kebab-case`/`<module>.<role>.ts`, DB `snake_case`, TS `camelCase`, enum `SCREAMING_SNAKE_CASE`                                                                                                                                                                                                                                                                                                                                                              |
| Internal API   | path ขึ้นต้น `/internal/*` — ใช้ได้เฉพาะเมื่อ internal JWT มี `iss` เป็น service ที่ได้รับอนุญาต; **ห้ามเปิดผ่าน gateway**                                                                                                                                                                                                                                                                                                                                                        |
| Logging        | access log ของ `service-kit` เป็น JSON บรรทัดละ request พร้อม request id; log **route pattern** (`/public/tickets/:token`) ไม่ใช่ path จริง เพราะ path มี `public_token` ([ADR-0008](adr/0008-public-access-token.md)); ห้าม log password/token/PII                                                                                                                                                                                                                      |
| ภาษา           | โค้ด/คอมเมนต์/commit เป็นอังกฤษ; เอกสารภายในเป็นไทย; ข้อความบน UI เป็นไทย                                                                                                                                                                                                                                                                                                                                                                                               |

## 10. Deployment (เป้าหมายพอร์ต)

| ส่วน         | ตัวเลือกที่แนะนำ                                                              | หมายเหตุ                                                          |
| ----------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Web         | Vercel (Git integration)                                                  | ไม่ต้องมี step ใน GitHub Actions                                    |
| Services ×6 | Docker image จาก GHCR → PaaS ที่รับ container (Render / Railway / Fly.io)    | CD ยิง deploy hook ต่อ service ([08](08-cicd-and-git-workflow.md)) |
| DB          | Managed Postgres — 5 database (หรือ 5 schema ถ้าผู้ให้บริการจำกัดจำนวน database) | `drizzle-kit migrate` ต่อ service ตอน deploy                      |
| Storage     | S3-compatible (Cloudflare R2 / S3)                                        |                                                                  |

> **คำเตือนเรื่องต้นทุน:** 6 service = 6 container ที่ต้อง deploy และดูแล แพ็กเกจฟรีของแต่ละเจ้าเปลี่ยนบ่อยและอาจรับไม่ครบ ให้เช็คเงื่อนไขล่าสุดตอน Sprint 5 (ไม่ได้ตรวจสอบในเอกสารนี้) — ทางสำรองสำหรับพอร์ตคือ demo ในเครื่องด้วย `docker compose --profile full up` + วิดีโอ/GIF
