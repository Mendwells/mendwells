# คู่มือลงมือ Sprint 0 (S0-02 ถึง S0-09)

สำหรับ KumPong ใช้คู่กับ [รายการ Issue](sprint-0-1-issues.md) — Issue บอกว่าต้องได้อะไร คู่มือนี้บอกว่าเขียนไฟล์ไหน ตามลำดับใด และแต่ละฟังก์ชันสัญญาอะไรไว้

## 1. วิธีใช้คู่มือนี้

- **เป็นสเปค ไม่ใช่โค้ด** บล็อกโค้ดทุกบล็อกเป็น _ตัวอย่างประกอบ_ ที่บอกแค่รูปร่างของ signature หรือข้อมูล ไม่มีตัวเนื้อฟังก์ชัน
- ชื่อที่มี **†** เป็นชื่อที่คู่มือเสนอเอง เพราะเอกสารไม่ได้กำหนด เปลี่ยนได้ ส่วนชื่อที่ไม่มี † มาจาก `docs/` หรือคอมเมนต์ `TODO` ใน stub
- จุดที่เอกสารขาดหรือขัดกันอยู่ใน [§13 ข้อสังเกต](#13-ข้อสังเกตและสิ่งที่เอกสารยังไม่ชัด) อ้างเป็น **N1, N2, …** — ตัดสินใจก่อนเขียนข้อที่อ้างถึง

## 2. ลำดับเขียน

เวลาเป็น **ค่าประมาณขนาดงานเท่านั้น** ไม่ได้มาจากการวัดและไม่ผูกพัน

| ลำดับ | Issue | ต้องเสร็จก่อน   | ประมาณ  | ไฟล์ที่แตะ                                                                                            |
| ---- | ----- | ------------ | ------- | -------------------------------------------------------------------------------------------------- |
| 1    | S0-02 | —            | 4–6 ชม. | `packages/contracts/src/{enums,error-codes,index}.ts`, `schemas/internal.ts`                       |
| 2    | S0-03 | S0-02 (code) | 4–6 ชม. | `packages/service-kit/src/{constants,app-factory,request-id,logger,errors,env,db,health,index}.ts` |
| 3    | S0-04 | S0-03        | 4–6 ชม. | `packages/service-kit/src/{internal-auth,service-client,server,index}.ts`                          |
| 3    | S0-05 | S0-03        | 2–3 ชม. | `services/*/src/{env,app,index}.ts` และ `db/index.ts` ของ 5 service ที่มี database                    |
| 4    | S0-06 | S0-04, S0-05 | 3–5 ชม. | `services/gateway/src/{app,env}.ts`, `routes/proxy.route.ts`                                       |
| 5    | S0-07 | S0-06        | 1 ชม.   | `apps/web/next.config.ts`                                                                          |
| 6    | S0-08 | S0-03        | 2–4 ชม. | `packages/service-kit/src/app-factory.ts`, `package.json`                                          |
| 6    | S0-09 | S0-06        | 1–2 ชม. | `services/gateway/src/app.ts` และไฟล์ route ใหม่ 1 ไฟล์                                               |

- ตาม Issue นั้น S0-03 ไม่ต้องรอ S0-02 แต่ `errors.ts` ใช้ error code จาก contracts จึงควรเขียน `error-codes.ts` ก่อนเป็นอย่างแรก
- S0-04 กับ S0-05 ทำสลับกันได้ ส่วน S0-08 และ S0-09 เป็น `priority:should` ตัดออกได้โดยไม่กระทบ M0

## 3. S0-02 · สัญญา internal API

### ไฟล์

| ไฟล์ (`packages/contracts/src/`) | หน้าที่                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `enums.ts`                      | Zod enum ตาม [03 §2](../03-database.md) ที่มากกว่าหนึ่งฝั่งต้องรู้                                                  |
| `error-codes.ts`                | รายการ error code และ type ของ envelope ตาม [04 §7](../04-api-design.md)                                  |
| `schemas/internal.ts`           | request/response ของทั้ง 10 endpoint ในตารางด้านล่าง                                                          |
| `index.ts`                      | re-export ทุกอย่าง — `package.json` เปิด export ทางเดียวคือ `.` จึง import ลึกจาก `@mendwell/contracts/...` ไม่ได้ |

### ไฟล์ schema ไหนรับอะไร

| ไฟล์                                      | เจ้าของใน CODEOWNERS | Sprint 0                                 |
| ---------------------------------------- | ------------------- | ---------------------------------------- |
| `internal.ts`                            | KumPong             | **schema ของ internal API ทั้งหมด** (ดู N1) |
| `customer.ts`, `part.ts`                 | qonnow              | ยังไม่แตะ — API ภายนอก (customer คือ S1-06) |
| `media.ts`                               | SaBo4K              | ยังไม่แตะ — API ภายนอก                     |
| `auth.ts`                                | KumPong             | ยังไม่แตะ — S1-01                          |
| `ticket.ts`, `quotation.ts`, `public.ts` | KumPong             | ยังไม่แตะ — Sprint 2 ขึ้นไป                  |

### Endpoint ทั้งหมดจาก [04 §4](../04-api-design.md)

ทุก endpoint ต้องมี internal JWT และตอบ error ร่วมกันได้: `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 FORBIDDEN` (`iss` ไม่ตรง), `500 INTERNAL_ERROR` คอลัมน์ error ด้านล่างจึงมีเฉพาะที่เพิ่มขึ้นมา

| Provider  | Method + path                                  | `iss` ที่อนุญาต | Input                                                        | Response ที่เอกสารระบุ                                | Error เพิ่ม                | Idempotent |
| --------- | ---------------------------------------------- | ------------ | ------------------------------------------------------------ | -------------------------------------------------- | ------------------------ | ---------- |
| customer  | `GET /internal/devices/:id`                    | `repair`     | path `id`                                                    | device + customer ที่พอสำหรับ snapshot ของ ticket     | `404 NOT_FOUND`          | ✅ อ่าน     |
| customer  | `GET /internal/search`                         | `gateway`    | query `q`                                                    | ลูกค้าและอุปกรณ์ที่ตรง                                   | —                        | ✅ อ่าน     |
| inventory | `GET /internal/parts`                          | `repair`     | query `ids`                                                  | ชื่อ, SKU, ราคาปัจจุบัน ต่อ part (N2)                    | — (N2)                   | ✅ อ่าน     |
| inventory | `POST /internal/stock/check`                   | `repair`     | รายการ part + จำนวน (N3)                                     | พอหรือไม่พอ ใช้เตือนเท่านั้น ไม่จอง (N3)                   | — (N3)                   | ✅         |
| inventory | `POST /internal/stock/deductions`              | `repair`     | body `{idempotencyKey, ticketId, quotationId, items[]}` (N4) | `200 {status}` เป็น `DEDUCTED` หรือ `RELEASED` (N15) | `409 INSUFFICIENT_STOCK` | ✅ ด้วย key |
| inventory | `POST /internal/stock/deductions/:key/release` | `repair`     | path `key`                                                   | `200 {status}` ตาม enum `deduction_status`         | `404 NOT_FOUND` (N5)     | ✅         |
| repair    | `GET /internal/tickets`                        | `gateway`    | query `deviceIds`                                            | ticket ย้อนหลังของอุปกรณ์ (N2)                         | —                        | ✅ อ่าน     |
| repair    | `GET /internal/public/tickets/:token`          | `gateway`    | path `token`                                                 | สถานะ, timeline, เบอร์และอุปกรณ์ที่ mask แล้ว (N14)      | `404 NOT_FOUND`          | ✅ อ่าน     |
| repair    | `GET /internal/tickets/:id/summary`            | `gateway`    | path `id`                                                    | ข้อมูลพอให้ gateway ตรวจสิทธิ์ ticket ก่อนส่งต่อ media (N2) | `404 NOT_FOUND`          | ✅ อ่าน     |
| media     | `GET /internal/media`                          | `gateway`    | query `ticketId`, `visible`                                  | รายการรูปพร้อม presigned URL                         | —                        | ✅ อ่าน     |

Response ของ `devices/:id` ต้องมีข้อมูลครบสำหรับคอลัมน์ snapshot ใน `repair_tickets` ([03 §5](../03-database.md)): `customer_id`, `device_id`, ชื่อและเบอร์ลูกค้า, ประเภทอุปกรณ์, รุ่น และทะเบียน/Serial

### Error code ที่ต้องมีใน `error-codes.ts`

ตาราง [04 §7](../04-api-design.md) มี 13 ตัว ใส่ครบทีเดียว (`EMAIL_EXISTS` เพิ่มใน S1-01):

| HTTP | Code                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`                                                                                   |
| 401  | `UNAUTHENTICATED`                                                                                    |
| 403  | `FORBIDDEN`                                                                                          |
| 404  | `NOT_FOUND`                                                                                          |
| 409  | `INVALID_TRANSITION`, `INSUFFICIENT_STOCK`, `PHONE_EXISTS`, `EMAIL_EXISTS`, `QUOTATION_NOT_EDITABLE` |
| 429  | `RATE_LIMITED`                                                                                       |
| 500  | `INTERNAL_ERROR`                                                                                     |
| 502  | `UPSTREAM_ERROR`                                                                                     |
| 503  | `UPSTREAM_UNAVAILABLE`                                                                               |

รูปร่างของ envelope (ตัวอย่างประกอบ):

```text
{ error: { code, message, details?, requestId } }
```

### ล็อกก่อนเขียน

- เงินเป็น string ทศนิยม 2 ตำแหน่ง เช่น `"1250.00"` ไม่ใช่ number ([04 §8](../04-api-design.md))
- วันเวลาเป็น ISO-8601 UTC
- JSON ใช้ `camelCase` ส่วนคอลัมน์ใน database เป็น `snake_case` ([02 §9](../02-architecture.md))
- `idempotencyKey` มีรูปแบบ `quotation:<quotationId>` ([03 §6](../03-database.md), [ADR-0004](../adr/0004-stock-deduction.md))
- จำนวนของ PART ต้องเป็นจำนวนเต็ม ([03 §5](../03-database.md))
- N1–N5 ตัดสินใจแล้ว field ทั้งหมดอยู่ใน [04 §4](../04-api-design.md)

### Test ที่ควรเขียนคู่กัน

งานนี้มีแค่ schema จึงตรวจด้วย typecheck เป็นหลัก ส่วน contract test ตาม [07 §1](../07-testing-strategy.md) จะเขียนที่ service ผู้ให้และผู้เรียกเมื่อมี endpoint จริง test ของรูปร่าง schema อยู่ใน `packages/contracts/tests/internal.test.ts`

### เสร็จเมื่อ

- [ ] `pnpm build:packages` ผ่าน และ `pnpm typecheck` ผ่านทุก service
- [ ] นับ endpoint ใน `internal.ts` ได้ 10 ตัวตรงกับตาราง 04 §4
- [ ] Bon และพี่นอร์ทคอมเมนต์ยืนยันใน PR

## 4. S0-03 · service-kit: app factory

### ไฟล์ (`packages/service-kit/src/`)

| ไฟล์              | หน้าที่                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| `constants.ts`   | ชื่อ service, อายุ JWT, timeout และจำนวน retry                          |
| `errors.ts`      | `AppError`, ตัวแปลง error ทุกชนิดเป็น envelope และ `validationHook`      |
| `request-id.ts`  | middleware รับหรือสร้าง `X-Request-Id`                                  |
| `logger.ts`      | access log แบบ JSON ที่ log route pattern ไม่ใช่ path จริง                |
| `health.ts`      | schema และการตรวจของ `/health`                                       |
| `env.ts`         | ตรวจ `process.env` ด้วย Zod ตอน boot                                  |
| `db.ts`          | สร้าง pool ของ `pg` และ Drizzle instance                              |
| `app-factory.ts` | ประกอบ `OpenAPIHono` กับ request-id, logger, error handler, `/health` |
| `index.ts`       | re-export ทั้งหมด                                                      |

### สัญญาของฟังก์ชัน

ตัวอย่างประกอบ:

```ts
class AppError extends Error {
  constructor(code: ErrorCode, message: string, options?: { details?: unknown; cause?: unknown });
  // status comes from ERROR_HTTP_STATUS[code]
}
function parseEnv<T extends ZodType>(schema: T): output<T>;
function createDb(
  url: string,
  options?: { schema?: S; max?: number },
): {
  db: NodePgDatabase<S>;
  pool: Pool;
  checkDb: () => Promise<void>;
};
function createApp(options: {
  service: ServiceName;
  checkDb?: () => Promise<void>;
  internalJwtSecret?: string;
  trustIncomingRequestId?: boolean;
}): OpenAPIHono<AppEnv>; // more options: CreateAppOptions in app-factory.ts
function createRouter(): OpenAPIHono<AppEnv>;
```

| ฟังก์ชัน       | Input                                    | Output                           | กรณีผิดพลาด                                                                |
| ----------- | ---------------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| `AppError`  | code, status, message, `details?`        | error ที่ handler แปลงเป็น envelope | —                                                                        |
| `parseEnv`  | Zod schema ของ service นั้น                | env ที่มี type ถูกต้อง                | env ผิด → บอกชื่อตัวแปรที่ผิด แล้วจบ process ทันที **ห้ามพิมพ์ค่า** เพราะอาจเป็น secret |
| `createDb`  | `DATABASE_URL`                           | Drizzle instance (และ pool†)     | ยังไม่ต่อ database ตอนสร้าง จึงรู้ผลจาก `/health`                               |
| `createApp` | ชื่อ service† และฟังก์ชันตรวจ database† (ถ้ามี) | app ที่มี `GET /health` แล้ว         | error ที่ไม่รู้จัก → `500 INTERNAL_ERROR` ไม่มี stack trace ใน response          |

Signature ทั้งหมดล็อกแล้วใน [PLAN-004 §3.3](../plans/PLAN-004-service-kit-and-health.md) และวิธีใช้อยู่ที่ [02 §5.1](../02-architecture.md)

### ล็อกก่อนเขียน

- `X-Request-Id`: service ภายในใช้ค่าที่ผู้เรียกส่งมา ถ้าไม่มีหรือรูปแบบไม่ถูกให้สร้างใหม่ ส่วน gateway สร้างใหม่เสมอ (N19) แล้วใส่ทั้งใน log, response header และ `error.requestId`
- Error จาก Zod validation ของ route ต้องออกเป็น `VALIDATION_ERROR` ใน envelope เดียวกัน — `OpenAPIHono` มี `defaultHook` สำหรับจัดการจุดนี้
- `/health` ตอบ `{status, service, db}` และ 503 เมื่อ database ล่ม ([02 §9](../02-architecture.md)) ไม่ต้องใช้ JWT เพราะ S0-05 ตรวจด้วยการเรียกพอร์ตตรงๆ
- ห้าม log password, token และ PII ([02 §9](../02-architecture.md))

### Test ที่ควรเขียนคู่กัน

ใช้ `app.request()` ตาม [07 §1](../07-testing-strategy.md) ไม่ต้องเปิดพอร์ต (ที่อยู่ของ test ดู N6)

- ส่ง `X-Request-Id` มา → ได้ค่าเดิมกลับ; ไม่ส่ง → ได้ค่าใหม่
- route ที่ throw `AppError` → status และ code ตรง; route ที่ throw `Error` ธรรมดา → 500 และ body ไม่มีข้อความเดิมหรือ stack
- body ผิด schema → `400 VALIDATION_ERROR` พร้อม `details`
- database ต่อไม่ได้ → `/health` ยังตอบได้และบอกว่า `db` มีปัญหา

### เสร็จเมื่อ

- [ ] `pnpm build:packages && pnpm typecheck` ผ่าน
- [ ] test ด้านบนผ่าน

## 5. S0-04 · service-kit: internal auth และ service client

### ไฟล์ (`packages/service-kit/src/`)

| ไฟล์                 | หน้าที่                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| `internal-auth.ts`  | เซ็นและตรวจ internal JWT, middleware `internalAuth()` และ `requireRole(...)` |
| `service-client.ts` | ตัวห่อ `fetch` สำหรับเรียก service อื่น: timeout, retry, ส่งต่อ header, แปลง error  |
| `server.ts`         | `startServer()`: เปิดพอร์ต และปิด server กับ pool เมื่อได้ `SIGINT`/`SIGTERM`      |

### Claims ของ internal JWT

HS256, secret `INTERNAL_JWT_SECRET`, อายุ **60 วินาที** ([02 §6](../02-architecture.md), [ADR-0009](../adr/0009-microservices-boundaries.md))

| Claim  | ผู้ใช้ที่ล็อกอิน (ออกโดย gateway)   | `/public/*` (ออกโดย gateway) | service → service       |
| ------ | ---------------------------- | ---------------------------- | ----------------------- |
| `iss`  | `gateway`                    | `gateway`                    | ชื่อ service เช่น `repair` |
| `sub`  | user id                      | `public`                     | เท่ากับ `iss`             |
| `role` | `ADMIN`/`STAFF`/`TECHNICIAN` | `PUBLIC`                     | `SYSTEM`                |
| `rid`  | request id                   | request id                   | request id              |

### สัญญาของฟังก์ชัน

ตัวอย่างประกอบ:

```ts
function signInternalJwt(claims: InternalClaims, secret: string): Promise<string>;
function internalAuth(options: { secret: string; allowedIssuers?: string[] }): MiddlewareHandler;
function requireIssuer(...issuers: string[]): MiddlewareHandler;
function requireRole(...roles: InternalRole[]): MiddlewareHandler;
function createServiceClient(options: ServiceClientOptions): ServiceClient;
```

| ฟังก์ชัน                 | ทำอะไร                                                          | กรณีผิดพลาด                                                                                                             |
| --------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `signInternalJwt`     | คืน token อายุ 60 วินาที                                            | —                                                                                                                     |
| `internalAuth`        | ตรวจ `Authorization: Bearer` แล้วเก็บ claims ใน context           | ไม่มี/ผิด/หมดอายุ → `401 UNAUTHENTICATED`; `iss` ไม่อยู่ในรายการ → `403 FORBIDDEN`                                           |
| `requireRole`         | ให้ผ่านเฉพาะ role ที่ระบุ                                            | `403 FORBIDDEN`                                                                                                       |
| `createServiceClient` | เรียก service ปลายทางและ parse response ด้วย schema จาก contracts | ต่อไม่ได้/timeout → `503 UPSTREAM_UNAVAILABLE` พร้อม `details.service`; 5xx หรือ response ผิด schema → `502 UPSTREAM_ERROR` |

Error 404/409 ของปลายทางที่เป็น envelope ถูกต้อง เช่น `409 INSUFFICIENT_STOCK` ต้องแปลงเป็น `AppError` ที่ยังมี code เดิม ส่วน 4xx อื่นเป็น `UPSTREAM_ERROR` ([04 §7](../04-api-design.md)) เพราะ saga ใน Sprint 4 แยกเส้นทางจาก code นี้

### ล็อกก่อนเขียน

- Timeout ค่าเริ่มต้น 3 วินาที ปรับได้ต่อ endpoint; retry **สูงสุด 2 ครั้ง** เฉพาะ GET และ endpoint ที่ idempotent ด้วย key ([04 §8](../04-api-design.md))
- POST ต้องไม่ retry เอง ผู้เรียกต้องระบุชัดว่า idempotent
- ค่าเหล่านี้ไม่มีใน `.env.example` จึงเป็นค่าคงที่ในโค้ด ไม่ใช่ env
- ส่งต่อ `X-Request-Id` ทุก hop
- ไลบรารี JWT: `hono` ที่ติดตั้งอยู่มี helper ในตัว (`hono/jwt`) จึงไม่จำเป็นต้องเพิ่ม dependency

### Test ที่ควรเขียนคู่กัน

แถว Authorization ใน [07 §2](../07-testing-strategy.md) และเพิ่มส่วน client:

- ไม่มี token, secret ผิด, หมดอายุ → 401; `iss` ผิด → 403; role ผิด → 403
- ปลายทางไม่ตอบ → `UPSTREAM_UNAVAILABLE` ภายในเวลาที่กำหนด
- GET ที่ล้มเหลวถูกเรียกรวมไม่เกิน 3 ครั้ง; POST ธรรมดาถูกเรียกครั้งเดียว
- ปลายทางตอบ 409 พร้อม envelope → ได้ code เดิม

### เสร็จเมื่อ

- [ ] `pnpm build:packages && pnpm typecheck` ผ่าน และ test ด้านบนผ่าน

## 6. S0-05 · `/health` ทุก service

### ไฟล์ (ทำซ้ำใน `services/{gateway,identity,customer,repair,inventory,media}/src/`)

| ไฟล์           | หน้าที่                                                             |
| ------------- | ---------------------------------------------------------------- |
| `env.ts`      | Zod schema ของ env ของ service นั้น แล้วเรียก `parseEnv`             |
| `db/index.ts` | เรียก `createDb(DATABASE_URL)` — ไม่มีใน gateway                    |
| `app.ts`      | เรียก `createApp()` แล้ว export `app` ห้ามเปิดพอร์ตที่นี่ เพื่อให้ test ใช้ได้ |
| `index.ts`    | เรียก `startServer()` ตาม `PORT` เท่านั้น                            |

### Env ที่ต้องตรวจ (จาก `.env.example` ของแต่ละตัว)

| Service     | Port dev | นอกจาก `NODE_ENV`, `PORT`, `INTERNAL_JWT_SECRET`                                                                                                              |
| ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gateway`   | 3001     | `JWT_SECRET`, `IDENTITY_SERVICE_URL`, `CUSTOMER_SERVICE_URL`, `REPAIR_SERVICE_URL`, `INVENTORY_SERVICE_URL`, `MEDIA_SERVICE_URL`                              |
| `identity`  | 3101     | `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`                                                                                                                |
| `customer`  | 3102     | `DATABASE_URL`                                                                                                                                                |
| `repair`    | 3103     | `DATABASE_URL`, `CUSTOMER_SERVICE_URL`, `INVENTORY_SERVICE_URL`, `WEB_URL`, `VAT_RATE`, `APPROVAL_RECONCILE_INTERVAL_SECONDS`, `APPROVAL_STUCK_AFTER_SECONDS` |
| `inventory` | 3104     | `DATABASE_URL`                                                                                                                                                |
| `media`     | 3105     | `DATABASE_URL`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`                                                                     |

### ล็อกก่อนเขียน

- **อ่านพอร์ตจาก `PORT` เสมอ** เพราะใน `docker-compose.yml` ทุก service ใช้ 3000 ไม่ใช่พอร์ต dev
- `TEST_DATABASE_URL` อยู่ใน `.env.example` แต่ `docker-compose.yml` ไม่ได้ส่งให้ จึงห้ามบังคับใน schema ของ runtime
- ไฟล์ของ customer, inventory และ media อยู่ในโฟลเดอร์ที่ Bon และพี่นอร์ทเป็นเจ้าของ CODEOWNERS จะขอ review เอง ([05 §5](../05-team-and-ownership.md) ให้ KumPong เป็นคนทำ skeleton)

### Test ที่ควรเขียนคู่กัน

`services/<name>/tests/integration/`: `GET /health` ผ่าน `app.request()` ตอบ 200 เมื่อ database ใช้ได้ (ต้อง `pnpm db:up` ก่อน) ค่า env ของ test อยู่ใน `vitest.config.ts` ของแต่ละ service (N18)

### เสร็จเมื่อ

- [ ] `pnpm dev` แล้ว `curl.exe http://localhost:3101/health` (และพอร์ตอื่นครบ 6 ตัว) ตอบ `ok`
- [ ] `docker compose stop postgres` แล้ว `/health` ของ service ที่มี database บอกว่า `db` มีปัญหา

## 7. S0-06 · gateway route table และ `/health/all`

### ไฟล์ (`services/gateway/src/`)

| ไฟล์                          | หน้าที่                                            |
| ---------------------------- | ----------------------------------------------- |
| `routes/proxy.route.ts`      | ตาราง path → service เป็น data และตัวส่งต่อ request |
| `routes/health-all.route.ts` | `/health/all`                                   |
| `app.ts`                     | ต่อทุก route ไว้ใต้ `/api/v1`                       |

### Route table ([04 §2](../04-api-design.md))

| Path ใต้ `/api/v1`                                               | ไปที่         | Env                     |
| --------------------------------------------------------------- | ----------- | ----------------------- |
| `/auth/*`, `/users/*`                                           | identity    | `IDENTITY_SERVICE_URL`  |
| `/customers/*`, `/devices/*`                                    | customer    | `CUSTOMER_SERVICE_URL`  |
| `/tickets/:id/attachments`, `/attachments/*`                    | media       | `MEDIA_SERVICE_URL`     |
| `/tickets/*` ที่เหลือ, `/quotations/*`                             | repair      | `REPAIR_SERVICE_URL`    |
| `/parts/*`                                                      | inventory   | `INVENTORY_SERVICE_URL` |
| `/public/tickets/:token/quotation`, `.../approve`, `.../reject` | repair      | `REPAIR_SERVICE_URL`    |
| `/public/tickets/:token`, `/history`                            | gateway เอง | นอกขอบเขต S0-06         |
| `/internal/*`                                                   | ไม่ route    | ต้องได้ 404               |

### ล็อกก่อนเขียน

- gateway **ตัด `/api/v1` ออก** ก่อนส่งต่อ: ภายนอกเรียก `/api/v1/tickets` แต่ service ได้รับ `/tickets` ([02 §6](../02-architecture.md))
- `/tickets/:id/attachments` ต้องถูกเทียบก่อน `/tickets/*` ไม่งั้นจะไปถึง repair
- timeout, header ที่ส่งต่อ และการแปลง error อยู่ใน [PLAN-005](../plans/PLAN-005-gateway-and-web-proxy.md)
- `/health/all` เรียก `/health` ของทั้ง 5 service พร้อมกัน ตัวที่ล่มต้องไม่ทำให้ทั้งคำตอบเป็น 500; รูปร่างของ response อยู่ใน [02 §9](../02-architecture.md)
- ตรวจ cookie ตั้งแต่ตอนนี้: ไม่มี ผิด หรือหมดอายุ → `401`; path ที่ไม่ต้องล็อกอินใช้ role `PUBLIC` เสมอ

### Test ที่ควรเขียนคู่กัน

- แต่ละ path ในตารางไปถูก service โดยใช้ปลายทางจำลอง
- `/api/v1/internal/...` → 404 และปลายทางไม่ถูกเรียก (แถว "Internal API ไม่รั่ว" ใน [07 §2](../07-testing-strategy.md))
- ปลายทางหนึ่งตัวล่ม → `/health/all` ระบุชื่อตัวนั้น และตัวอื่นยังเป็น `ok`

### เสร็จเมื่อ

- [ ] `curl.exe http://localhost:3001/api/v1/health/all` แสดงครบทุก service
- [ ] `curl.exe -i http://localhost:3001/api/v1/internal/parts` ได้ 404

## 8. S0-07 · Next rewrite

### ไฟล์

`apps/web/next.config.ts` — เพิ่ม `rewrites()` ตรงคอมเมนต์ `TODO(KumPong)` โดยคงตัวเลือก `agentRules` และ `experimental.agentUpgrade` ไว้

### สัญญา

| ส่วน  | ค่า                                                                     |
| ---- | ---------------------------------------------------------------------- |
| รับ   | `/api/*` ทุก path                                                       |
| ส่งไป | `API_URL` + path เดิม **รวม `/api`** เพราะ gateway ใช้ `/api/v1`         |
| Env  | `API_URL` (dev คือ `http://localhost:3001` จาก `apps/web/.env.example`) |

Next อ่าน `API_URL` ตอน `next build` จึงต้องตั้งก่อน build; ถ้าไม่ตั้งจะใช้ `http://localhost:3001`

`API_URL` เป็นตัวแปรฝั่ง server ห้ามใช้ prefix `NEXT_PUBLIC_` เพราะเบราว์เซอร์ต้องไม่รู้จัก gateway ([02 §8](../02-architecture.md))

### Test ที่ควรเขียนคู่กัน

เอกสารไม่ได้กำหนด test ของ web ใน Sprint 0 จึงตรวจด้วยมือ ส่วน `Set-Cookie` ตรวจพร้อม S0-09

### เสร็จเมื่อ

- [ ] `curl.exe http://localhost:3000/api/v1/health/all` ตอบเหมือนเรียกพอร์ต 3001
- [ ] login ชั่วคราวของ S0-09 ผ่านพอร์ต 3000 แล้วเบราว์เซอร์มี cookie `mw_session` ของ `localhost:3000`

## 9. S0-08 · OpenAPI ต่อ service และ Spike ของ ADR-0002

### ไฟล์

| ไฟล์                                       | หน้าที่                                                |
| ----------------------------------------- | --------------------------------------------------- |
| `packages/service-kit/src/app-factory.ts` | เพิ่ม `/openapi.json` และ `/docs` ให้ทุก service        |
| `packages/service-kit/package.json`       | dependency ของ Scalar: `@scalar/hono-api-reference` |

### ล็อกก่อนเขียน

- เอกสารเป็น OpenAPI 3.1 ซึ่ง `@hono/zod-openapi` ที่ติดตั้งอยู่มีเมธอด `doc31` รองรับ
- `/docs` และ `/openapi.json` อยู่ที่พอร์ตของแต่ละ service ไม่อยู่ใน route table ของ gateway ([04](../04-api-design.md) บทนำ)
- ทั้งสองเส้นไม่ต้องมี internal JWT และตอบ 404 ใน `NODE_ENV=production`

### Spike ที่ต้องตอบ ([ADR-0002](../adr/0002-api-contract.md))

| คำถาม                                                                | ถ้าผ่าน              | ถ้าไม่ผ่าน (fallback ใน ADR)                                      |
| -------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------- |
| Hono RPC (`hc`) ใช้กับ route ของ `@hono/zod-openapi` ได้ไหมเมื่อมีหลาย app | ใช้ `hc` เป็น client | สร้าง client เองจาก Zod schema หรือ generate จาก `/openapi.json` |

ข้อจำกัดที่ต้องผ่านด้วย: **web ห้าม import type จาก service ใดๆ** (Consequences ของ ADR-0002) ถ้า `hc` ต้องใช้ type ของ app จาก service โดยตรงให้ถือว่าไม่ผ่าน

**ผล:** ไม่ใช้ `hc`; web เขียน client เองจาก Zod schema เหตุผลและ signature อยู่ใน [ADR-0002](../adr/0002-api-contract.md)

### Test ที่ควรเขียนคู่กัน

`GET /openapi.json` ตอบ 200 และมี path `/health` กับ route ตัวอย่างใน test ที่ใช้ schema จาก `@mendwell/contracts`

### เสร็จเมื่อ

- [ ] เปิด <http://localhost:3103/docs> แล้วเห็น `/health`
- [ ] บันทึกผล Spike ลง ADR-0002 และเปลี่ยนบรรทัดสถานะ

## 10. S0-09 · Login ชั่วคราวสำหรับ dev

### ไฟล์ (`services/gateway/src/`)

| ไฟล์                          | หน้าที่                                                 |
| ---------------------------- | ---------------------------------------------------- |
| `routes/dev-auth.route.ts` † | `/auth/login`, `/auth/logout` และ `/auth/me` แบบปลอม |
| `app.ts`                     | ต่อ route นี้ **ก่อน** proxy และเฉพาะเมื่อไม่ใช่ production  |

### สัญญา

| Endpoint            | ผล                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/login`  | ตั้ง cookie `mw_session` เป็น JWT ที่มี `sub`, `role` และ `exp` (8 ชั่วโมง) เซ็นด้วย `JWT_SECRET`; ผู้ใช้ตัวอย่างอยู่ใน [11 §4](../11-onboarding.md) |
| `GET /auth/me`      | คืนผู้ใช้ตัวอย่างตาม cookie; ไม่มี cookie → `401 UNAUTHENTICATED`                                                                           |
| `POST /auth/logout` | ล้าง cookie                                                                                                                          |

### ล็อกก่อนเขียน

- ลักษณะ cookie ต้องเหมือนของจริงใน [04 §1](../04-api-design.md): httpOnly, SameSite=Lax, อายุ 8 ชั่วโมง (ไม่มี Secure เพราะ route นี้ไม่มีใน production) เพื่อให้หน้า login ไม่ต้องแก้เมื่อเปลี่ยนเป็น identity
- ใน production ต้อง **ไม่ลงทะเบียน route นี้เลย** ไม่ใช่แค่ตอบ error
- ห้ามใช้ข้อมูลคนจริงเป็นผู้ใช้ตัวอย่าง
- ถูกลบทั้งไฟล์ใน S1-04

### Test ที่ควรเขียนคู่กัน

- dev: login → ได้ cookie → `/auth/me` ตอบผู้ใช้ตัวอย่าง
- `NODE_ENV=production`: request ไปถึง identity แทน ไม่มี cookie จาก gateway

### เสร็จเมื่อ

- [ ] test ทั้งสองผ่าน และตรวจ cookie ผ่าน web ตาม §8 ได้

## 11. Checklist ตรวจรับ M0

รันใน PowerShell ที่โฟลเดอร์นอกสุดของ repo ใช้ `curl.exe` เพราะ `curl` ใน Windows PowerShell เป็นชื่อย่อของคำสั่งอื่น

- [ ] **1. เตรียมเครื่อง**

  ```powershell
  pnpm install
  pnpm setup:env
  pnpm db:up
  docker compose ps
  ```

  ควรเห็น `postgres` เป็น `healthy`

- [ ] **2. เปิดระบบ** แล้วปล่อย terminal นี้ไว้

  ```powershell
  pnpm dev
  ```

- [ ] **3. เรียกผ่าน gateway ตรงๆ** (terminal ใหม่) — ทุก service เป็น `ok`

  ```powershell
  curl.exe -i http://localhost:3001/api/v1/health/all
  ```

- [ ] **4. เรียกผ่าน web** — ได้ผลเหมือนข้อ 3

  ```powershell
  curl.exe -i http://localhost:3000/api/v1/health/all
  ```

- [ ] **5. ปิด 1 service** เช่น inventory: หาเลข PID ในคอลัมน์สุดท้าย แล้วแทนที่ `<PID>`

  ```powershell
  netstat -ano | findstr LISTENING | findstr :3104
  taskkill /PID <PID> /F
  curl.exe -i http://localhost:3001/api/v1/health/all
  ```

  ต้องบอกชัดว่า inventory ล่ม ตัวอื่นยัง `ok` และ **ไม่ใช่ 500 ทั้งก้อน** — `tsx watch` ไม่เปิด service ที่ถูกปิดแบบนี้ขึ้นมาเอง ให้ save ไฟล์ใน service นั้นหรือเริ่ม `pnpm dev` ใหม่

- [ ] **6. ปิด database** แล้วเปิดกลับ

  ```powershell
  docker compose stop postgres
  curl.exe -i http://localhost:3001/api/v1/health/all
  docker compose start postgres
  ```

  service ที่มี database ต้องรายงานว่า `db` มีปัญหาโดยไม่ล้มทั้ง process และกลับมาเองเมื่อเปิด database

- [ ] **7. ตรวจแบบเดียวกับ CI**

  ```powershell
  pnpm lint
  pnpm build
  pnpm typecheck
  pnpm test
  ```

- [ ] **8.** Bon และพี่นอร์ททำข้อ 1–4 ในเครื่องตัวเองผ่าน และ CI บน `main` เขียว

## 12. กับดักที่น่าจะเจอ

| กับดัก                                       | ที่มา                                                         | ทำอย่างไร                                                                                              |
| ------------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| service ใช้ `dist` ของ packages ไม่ใช่ `src`  | `exports` ใน `packages/*/package.json`                      | ใช้ `pnpm dev` ซึ่ง build packages ให้ก่อน หรือรัน `pnpm build:packages` เองก่อน typecheck                    |
| แก้ packages แล้ว service รีสตาร์ตเอง          | `tsx watch --include "../../packages/*/dist/**"`            | เป็นพฤติกรรมที่ตั้งใจ เห็น `Rerunning...` ทุก service ไม่ใช่ error                                              |
| export ใหม่ import ไม่ได้                     | `exports` มีแค่ `.`                                           | re-export ใน `src/index.ts` ของ package                                                               |
| ไม่ต้องใส่ `.js` ท้าย relative import          | `moduleResolution: Bundler` ใน `tsconfig.base.json`         | เขียน path โดยไม่มีนามสกุล                                                                                |
| import type แล้ว typecheck แดง              | `verbatimModuleSyntax: true`                                | ใช้ `import type`                                                                                      |
| ค่าจาก array/record เป็น `undefined` ได้      | `noUncheckedIndexedAccess: true`                            | ตรวจค่าก่อนใช้ เช่นตอนค้น route table                                                                      |
| `pnpm dev` ล้มเพราะไม่มี `.env`               | `--env-file=.env` ใน script `dev`                           | รัน `pnpm setup:env`                                                                                   |
| internal JWT ตรวจไม่ผ่านข้าม service ทั้งที่โค้ดถูก | `scripts/setup-env.mjs` สุ่ม secret ใหม่ทุกครั้ง และข้ามไฟล์ที่มีอยู่แล้ว | ถ้าลบ `.env` แค่บางตัวแล้วรันใหม่ secret จะไม่ตรงกัน ให้ลบ `.env` ของทุก service แล้วรัน `pnpm setup:env` ใหม่ทั้งชุด |
| แก้ `docker/postgres/init.sql` แล้วไม่มีผล     | `docker-compose.yml`: รันเฉพาะตอนสร้าง volume ครั้งแรก          | สร้าง database ที่ขาดเอง หรือสร้าง volume ใหม่ (**ข้อมูล dev หายทั้งหมด**)                                      |
| พอร์ต 5432 ชนกับ PostgreSQL ในเครื่อง          | `docker-compose.yml`                                        | ปิดตัวเดิมตาม [11 §7](../11-onboarding.md)                                                               |
| test ของ service ใช้ `service-kit` รุ่นเก่า    | `exports` ชี้ไป `dist`                                        | รัน `pnpm build:packages` ก่อน `pnpm test`                                                              |
| CI เขียวทั้งที่ test หาย                        | `--passWithNoTests`                                         | ลบ flag ออกจากทุก service แล้ว อย่าใส่กลับ                                                                 |

## 13. ข้อสังเกตและสิ่งที่เอกสารยังไม่ชัด

คู่มือนี้ไม่ได้ตัดสินใจแทน คอลัมน์ข้อเสนอเป็นจุดเริ่มให้ KumPong เลือก

**N1–N5, N14 และ N15 ตัดสินใจแล้ว** ตามคอลัมน์ข้อเสนอ ([PLAN-003](../plans/PLAN-003-s0-02-internal-contracts.md)) ผลอยู่ใน [04 §4](../04-api-design.md) ส่วน **N6, N8 และ N16–N27 ตัดสินใจแล้ว**ใน [PLAN-004 §2.1](../plans/PLAN-004-service-kit-and-health.md) ซึ่งมีเหตุผลเต็ม; **N7 ส่วน `/health/all`, N9–N11 และ N28–N35 ตัดสินใจแล้ว**ใน [PLAN-005 §2](../plans/PLAN-005-gateway-and-web-proxy.md); **N36–N41 ตัดสินใจแล้ว**ใน [PLAN-006 §2](../plans/PLAN-006-auth-contract-and-openapi-spike.md); **N12, N13 และ N42–N44 ปิดแล้ว**ใน [PLAN-007](../plans/PLAN-007-m0-readiness-for-teammates.md)

| #      | เรื่อง                                    | หลักฐาน                                                                                                                                                                                                      | ข้อเสนอ                                                                                                                                       | ต้องตอบก่อน    |
| ------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| ✅ N1  | schema ของ internal API อยู่ไฟล์ไหน        | ADR-0002 ข้อ 1 ให้แยกไฟล์ตามโดเมนและเจ้าของ service แต่มี stub `schemas/internal.ts` ของ KumPong และ S0-02 ระบุไฟล์นี้                                                                                                | ใช้ `internal.ts` ไฟล์เดียว เพราะ KumPong ล็อกทีเดียวได้ แล้วเพิ่มข้อยกเว้นใน ADR-0002                                                                   | S0-02        |
| ✅ N2  | field ของ response บางตัวไม่ได้ระบุครบ      | 04 §4 บอกแค่จุดประสงค์ของ `parts`, `tickets?deviceIds=` และ `tickets/:id/summary`; ไม่ได้บอกรูปแบบของ `ids`/`deviceIds` หรือผลเมื่อบาง id ไม่พบ                                                                       | คั่นด้วย comma และคืนเฉพาะที่พบ; `summary` มีอย่างน้อย id, สถานะ และ `technicianId` เพราะ TECHNICIAN เห็นเฉพาะงานที่ได้รับมอบหมาย (04 §1)                  | S0-02        |
| ✅ N3  | body และ response ของ `stock/check`     | 04 §4 ไม่ได้ระบุ                                                                                                                                                                                               | body เป็น `items[]` แบบเดียวกับ deductions และตอบ 200 เสมอพร้อมรายการที่ไม่พอ เพราะเป็นแค่การเตือน                                                     | S0-02        |
| ✅ N4  | ชื่อ field ของจำนวนไม่ตรงกัน                | `docs/03` §6 ใช้ `[{partId, qty}]` ส่วน `docs/04` §3 ใช้ `{partId, quantity}` และ 04 §4 ไม่ได้ระบุ field ใน `items[]`                                                                                             | ใช้ `quantity` ทุกที่ให้ตรงกับคอลัมน์ `quotation_items.quantity` แล้วแก้ 03 §6                                                                         | S0-02        |
| ✅ N5  | `release` ด้วย key ที่ไม่มีอยู่                | 04 §4 ไม่ได้ระบุ                                                                                                                                                                                               | `404 NOT_FOUND`; เรียกซ้ำหลังคืนแล้วได้ `RELEASED` เดิม                                                                                             | S0-02        |
| ✅ N6  | test ของ `packages/*` อยู่ที่ไหน            | `docs/07` §1 วาง test ไว้ใน `services/<name>/tests/`; `packages/*` ไม่มี script `test` และไม่มี vitest; CI วนเฉพาะ service                                                                                       | `packages/<name>/tests/` มี vitest และ script `test` ครบทั้งสอง package; CI รันในขั้น "Test shared packages"                                       | S0-03        |
| ✅ N7  | รูปร่างของ `/health` และ `/health/all`    | `docs/02` §9 มีแค่ `{status, db}`; gateway ไม่มี database (ADR-0010); ไม่ได้บอกค่าที่เป็นไปได้, HTTP status ตอนล่ม และ response ของ `/health/all`                                                                       | `/health` ตาม [02 §9](../02-architecture.md); `/health/all` แยกสถานะรายชื่อ service และตอบ 503 เมื่อมีตัวล่ม                                        | S0-03, S0-06 |
| ✅ N8  | claims ที่ไม่ได้ระบุ                         | `docs/02` §6: service → service ไม่ได้บอก `sub`; `/public/*` ไม่ได้บอก `role`                                                                                                                                   | `sub` เป็นชื่อ service เดียวกับ `iss`; public ใช้ role `PUBLIC` ที่ `requireRole` ไม่ให้ผ่านเว้นแต่ route ระบุเอง                                          | S0-04        |
| ✅ N9  | `/attachments/:id` ไม่มีใน route table    | `docs/04` §3 (media) มี `PATCH /attachments/:id` แต่ §2 มีแค่ `/tickets/:id/attachments`                                                                                                                        | เพิ่ม `/attachments/*` → media ใน 04 §2                                                                                                        | S0-06        |
| ✅ N10 | ตัวตนของ request ก่อนมี session            | S0-06 ส่งต่อ request ได้ก่อน S1-04 ซึ่งเป็นตัวตรวจ session แต่ service ต้องได้ internal JWT เสมอ (`docs/02` §6)                                                                                                        | ให้ gateway ตรวจ cookie ของ S0-09 ตั้งแต่ตอนนี้ ไม่มี cookie ตอบ 401; ห้ามออก token ที่มีสิทธิ์ให้ request ที่ไม่ล็อกอิน                                          | S0-06, S0-09 |
| ✅ N11 | login ปลอมอยู่ใน Sprint 0 หรือไม่           | `docs/05-team-and-ownership.md:54` บอกว่ามี แต่ 05 §5 และ 06 §1 ไม่ได้ลงไว้                                                                                                                                       | คง S0-09 เป็น should แล้วเพิ่มบรรทัดใน 05 §5                                                                                                      | S0-09        |
| ✅ N12 | เลขหัวข้อในคอมเมนต์ล้าสมัย                   | `packages/contracts/src/error-codes.ts:1` และ `packages/service-kit/src/errors.ts:1` อ้าง 04 §6 (ที่ถูกคือ §7); `ticket-transitions.ts:1` อ้าง §3 (ที่ถูกคือ §6); `services/repair/.env.example:19` อ้าง §4 (ที่ถูกคือ §5) | แก้ครบทั้ง 4 ไฟล์แล้ว                                                                                                                             | —            |
| ✅ N13 | web ไม่ได้เปิด TypeScript strict           | `apps/web/tsconfig.json:7` เป็น `"strict": false` แต่ `docs/01-requirements.md:107` และ badge ใน README บอกว่า strict                                                                                          | เปิด strict แล้ว ไม่มี type error                                                                                                                | ก่อน Sprint 1 |
| ✅ N14 | mask อะไรในหน้าลูกค้า                      | `docs/04` §3 เขียน "mask PII" แต่ `docs/01` กำหนดรูปแบบไว้แค่เบอร์โทร                                                                                                                                             | เบอร์เป็น `081-xxx-5678` และทะเบียน/Serial เฉพาะ 4 ตัวท้าย ใน `/internal/public/tickets/:token`; mask ที่ repair; `devices/:id` และ `search` ส่งค่าดิบ | S0-02        |
| ✅ N15 | deductions ด้วย key ที่ release แล้ว        | 04 §4 ไม่ได้ระบุ                                                                                                                                                                                               | `200 {status: "RELEASED"}` ไม่ตัดซ้ำ ไม่เพิ่ม error code; **repair อนุมัติเฉพาะเมื่อได้ `DEDUCTED`**                                                     | S0-02        |
| ✅ N16 | `AppError` รับ status ไหม                | status ขัดกับ code ได้                                                                                                                                                                                         | ไม่รับ ใช้ `ERROR_HTTP_STATUS[code]` เสมอ                                                                                                       | S0-03        |
| ✅ N17 | `NODE_ENV` มีค่าเริ่มต้นไหม                  | login ปลอมเปิดเมื่อไม่ใช่ production                                                                                                                                                                             | ไม่มี ต้องกำหนดเสมอ                                                                                                                             | S0-03        |
| ✅ N18 | env ของ test                            | `env.ts` ตรวจค่าตอน import                                                                                                                                                                                   | ค่าปลอมใน `vitest.config.ts`; database ใช้ `TEST_DATABASE_URL` หรือ `mendwell_<service>_test` เท่านั้น                                             | S0-05        |
| ✅ N19 | ใช้ `X-Request-Id` จากภายนอกไหม          | ค่าจากภายนอกถูกเขียนลง log                                                                                                                                                                                     | gateway สร้างใหม่เสมอ; service ภายในตรวจรูปแบบก่อนใช้                                                                                             | S0-03        |
| ✅ N20 | logger                                  | `hono/logger` พิมพ์ path ที่มี `public_token`                                                                                                                                                                    | access log ของเราเอง log route pattern                                                                                                       | S0-03        |
| ✅ N21 | router ที่แยกไฟล์                          | validation error ต้องเป็น envelope เดียวกัน                                                                                                                                                                     | สร้างด้วย `createRouter()` เสมอ                                                                                                                | S0-03        |
| ✅ N22 | เปิดตรวจ internal JWT เมื่อไร              | route ที่ลืมติดจะเปิดโล่ง                                                                                                                                                                                         | ทุก path ยกเว้น `/health`                                                                                                                      | S0-04        |
| ✅ N23 | กติกาตรวจ JWT                            | `hono/jwt` ยอมรับ token ที่ไม่มี `exp`                                                                                                                                                                           | HS256 เท่านั้น ต้องมี `exp` ไม่ตรวจ `iat` กับนาฬิกา                                                                                                  | S0-04        |
| ✅ N24 | แปลง error ปลายทาง                      | 403 ของระบบดูเหมือนผู้ใช้ไม่มีสิทธิ์                                                                                                                                                                                  | ส่งต่อเฉพาะ 404/409 ที่เป็น domain code; 4xx อื่นเป็น 502 ([04 §7](../04-api-design.md))                                                             | S0-04        |
| ✅ N25 | เปิดและปิดพอร์ต                            | `index.ts` ควรเหมือนกันทุก service                                                                                                                                                                             | `startServer()` ใน service-kit                                                                                                               | S0-05        |
| ✅ N26 | role ของผู้ใช้อยู่ที่ไหน                       | [03 §2](../03-database.md)                                                                                                                                                                                  | `UserRoleSchema` ใน contracts; `SYSTEM`/`PUBLIC` เพิ่มใน service-kit                                                                           | S0-04        |
| ✅ N27 | pool เมื่อ database ล่ม                    | `pg` ทำให้ process ตายถ้าไม่มีคนรับ error                                                                                                                                                                        | `createDb` รับ error ให้ และ timeout 2 วินาที                                                                                                    | S0-03        |
| ✅ N28 | อายุของ session cookie                   | `JWT_EXPIRES_IN=8h` ของ identity                                                                                                                                                                            | 8 ชั่วโมง ทั้ง `exp` และ `Max-Age` ([04 §1](../04-api-design.md))                                                                                | S0-09        |
| ✅ N29 | TECHNICIAN กับรูปแนบ                      | repair ยังไม่มี `/internal/tickets/:id/summary` ให้ gateway ถาม                                                                                                                                                 | ตอบ 403 ไปก่อน ต้องแก้ก่อนช่างใช้งานรูป (Sprint 5)                                                                                                  | S0-06        |
| ✅ N30 | timeout ที่ gateway                       | repair เรียก service อื่นต่อได้นานถึง 9.3 วินาที                                                                                                                                                                    | repair 10, media 25, ตัวอื่น 3 วินาที ([04 §8](../04-api-design.md))                                                                              | S0-06        |
| ✅ N31 | service ตอบ 401 ให้คนที่ล็อกอินแล้ว           | ถ้าส่งต่อ web จะพาไปหน้า login วนไม่จบ                                                                                                                                                                           | แปลงเป็น 502 ([04 §7](../04-api-design.md))                                                                                                   | S0-06        |
| ✅ N32 | ใช้ `createServiceClient` ทำ proxy ไหม   | รับแค่ GET/POST และต้องมี schema                                                                                                                                                                                | ไม่ใช้ ใช้ `hono/proxy`                                                                                                                         | S0-06        |
| ✅ N33 | retry ใน proxy                          | body เป็น stream อ่านซ้ำไม่ได้                                                                                                                                                                                   | ไม่ retry                                                                                                                                     | S0-06        |
| ✅ N34 | header ที่ส่งต่อ                            | cookie และ token ของผู้เรียกต้องไม่ถึง service                                                                                                                                                                    | เฉพาะ `Accept`, `Accept-Language`, `Content-Type` แล้วเติม internal JWT และ request id                                                         | S0-06        |
| ✅ N35 | `API_URL` ตอน build                     | Next เก็บผลของ `rewrites()` ไว้ตอน build และ CI build โดยไม่มีตัวแปรนี้                                                                                                                                            | มีค่าเริ่มต้น และต้องตั้งใน Vercel ก่อน build                                                                                                         | S0-07        |
| ✅ N36 | ความยาวรหัสผ่าน                           | ไม่มีเอกสารไหนกำหนด                                                                                                                                                                                           | 8–128 ตอนสร้างและ reset; login ตรวจแค่ไม่ว่าง ([04 §3](../04-api-design.md))                                                                     | S1-01        |
| ✅ N37 | สร้าง user ด้วย email ซ้ำ                  | 04 §7 มีแค่ `PHONE_EXISTS`                                                                                                                                                                                    | เพิ่ม `409 EMAIL_EXISTS`                                                                                                                       | S1-01        |
| ✅ N38 | response ของ auth และ users             | 04 §3 ไม่ได้ระบุ field                                                                                                                                                                                         | ตาม login ชั่วคราวของ S0-09 ([04 §3](../04-api-design.md))                                                                                     | S1-01        |
| ✅ N39 | `pageSize` สูงสุด                         | 04 §8 ไม่ได้ระบุ                                                                                                                                                                                               | `/users` ไม่เกิน 100                                                                                                                           | S1-01        |
| ✅ N40 | `/docs` ใน production                   | เปิดโครงสร้าง API ให้คนนอกเห็นถ้าพอร์ตหลุด                                                                                                                                                                         | ตอบ 404 ทั้ง `/docs` และ `/openapi.json`                                                                                                       | S0-08        |
| ✅ N41 | client ของ web                          | ผล Spike ของ [ADR-0002](../adr/0002-api-contract.md)                                                                                                                                                        | เขียนเองจาก Zod schema ไม่ใช้ `hc`                                                                                                              | S1-12        |
| ✅ N42 | rate limit ของ gateway อยู่ Sprint ไหน    | 01 และ 04 §8 กำหนดไว้ แต่ 06 ไม่ได้ลง                                                                                                                                                                           | Sprint 4 พร้อม public API ([06 §1](../06-roadmap.md))                                                                                         | Sprint 4     |
| ✅ N43 | สร้างตารางด้วย `db:push` หรือ `db:migrate` | 11 §4 ให้ใช้ `db:push` แต่ CI ใช้ `db:migrate`; ใช้ push ก่อนแล้ว migrate ล้ม                                                                                                                                       | ใช้ `db:migrate` ทีละ service ([02 §5.2](../02-architecture.md))                                                                               | S1-02, S1-07 |
| ✅ N44 | README แนะนำ `pnpm db:push`             | ขัดกับ N43                                                                                                                                                                                                    | เปลี่ยนเป็น `db:migrate` ต่อ service แล้ว                                                                                                         | S1-02, S1-07 |
