---

id: PLAN-004
title: S0-03/04/05 service-kit ให้ครบพร้อม test และ /health ของทั้ง 6 service
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0002, ADR-0009, ADR-0010, ADR-0008]
---

# PLAN-004 · service-kit + `/health` ทุก service (S0-03, S0-04, S0-05)

## 1. เป้าหมาย

ทำ Issue S0-03, S0-04, S0-05 ให้เสร็จใน PR เดียว เพื่อให้ Bon (customer, inventory) และพี่นอร์ท (media) เขียน route ของตัวเองบน skeleton ได้โดยไม่ต้องรอ KumPong ผลลัพธ์คือ `@mendwell/service-kit` ครบ (app factory, error envelope, env, db, internal JWT, service client, server starter) มี test ครบ และ `GET /health` ตอบได้ในทั้ง 6 service พร้อมคู่มือการใช้ที่เขียนใน `docs/` ให้เพื่อนร่วมทีมเพิ่ม route ที่มี validation, role check, internal-issuer check และ error ได้ **โดยไม่ต้องแก้ service-kit**

แผนถัดไปคือ [PLAN-005](PLAN-005-gateway-and-web-proxy.md) (gateway, Next rewrite, dev login) ซึ่งต้องรอแผนนี้ merge ก่อน

## 2. ข้อยกเว้นของกติกา และการตัดสินใจ (KumPong ต้องอ่านก่อนอนุมัติ)

**ข้อยกเว้นของกติกา "คนในทีมเขียนโค้ดแอปเอง":** KumPong สั่งให้ Executor เขียนโค้ดของ S0-03, S0-04, S0-05 เพื่อปลดบล็อกเพื่อนร่วมทีม ข้อยกเว้นนี้ **ใช้กับแผนนี้เท่านั้น** และ **อยู่ในไฟล์ที่ระบุเป็น path ตามข้อ 5 เท่านั้น** ไฟล์ใดที่ไม่อยู่ในตารางข้อ 5 ห้ามแตะ (ตามข้อ 7) S0-06 ถึง S0-09 อยู่ใน PLAN-005 ซึ่งมีข้อยกเว้นของตัวเอง

### 2.1 คำตอบของข้อสังเกตใน `sprint-0-guide.md` §13 (KumPong อนุมัติโดยเปลี่ยน status เป็น approved หรือแก้ตาราง)

คอลัมน์ "ต่างจากคู่มือ" ระบุจุดที่แผนนี้ไม่ใช้ข้อเสนอของคู่มือตรงๆ พร้อมเหตุผล

| #   | เรื่อง                                     | คำตอบที่ใช้                                                                                                                                                                                                          | ต่างจากคู่มือ                                                                                                                                                                                                          |
| --- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| N6  | test ของ `packages/*` อยู่ที่ไหน             | `packages/<name>/tests/` (เหมือน `contracts`) ใช้ vitest + script `test`; **ไม่ต้องแก้ `ci.yml`**                                                                                                                      | คู่มือบอกให้เพิ่มขั้นใน `ci.yml` แต่ PLAN-003 เพิ่มขั้น `pnpm --filter "./packages/*" --if-present test` ไว้แล้ว ขั้นนี้จะรัน service-kit เองทันทีที่มี script `test` (หลักฐานในข้อ 6) หลักฐานใน N6 ของคู่มือว่า "ไม่มี vitest ใน packages" ล้าสมัยแล้ว |
| N7  | รูปร่างของ `/health`                       | ตามข้อ 3.1: service ที่มี DB ตอบ `200 {"status":"ok","service":"<ชื่อ>","db":"up"}` และ `503 {"status":"error","service":"<ชื่อ>","db":"down"}`; gateway ไม่มี key `db`                                                     | ตรงตามข้อเสนอ เพิ่ม key `service` และ timeout ของการตรวจ DB 2 วินาที (ไม่มี timeout `/health` จะค้างตอน Postgres หยุด); ความเสี่ยงเรื่อง PaaS restart เพราะ 503 อยู่ข้อ 8                                                          |
| N8  | claims ที่ไม่ได้ระบุ                          | ตามข้อ 3.2: service → service ใช้ `sub` = ชื่อ service เดียวกับ `iss`; `/public/*` และ request ที่ยังไม่ล็อกอิน (เช่น `/auth/login`) ใช้ `sub="public"`, `role="PUBLIC"`                                                        | ตรงตามข้อเสนอ แต่ตั้งชื่อ role เป็น `PUBLIC` และให้ `requireRole()` ไม่อนุญาต `PUBLIC` เว้นแต่ route ระบุเอง                                                                                                                    |
| N12 | เลขหัวข้อในคอมเมนต์ล้าสมัย                    | `errors.ts` เขียนใหม่ทั้งไฟล์จึงอ้าง §7 ถูกต้องอยู่แล้ว; แก้ `services/repair/.env.example` บรรทัด 19 จาก §4 เป็น §5                                                                                                             | `ticket-transitions.ts:1` (อ้าง §3 ควรเป็น §6) อยู่นอกไฟล์ที่ยกเว้น **ไม่แก้** แจ้ง KumPong แก้เองหรือเปิดแผนใหม่                                                                                                                 |
| N16 | `AppError` รับ status ไหม                 | **ไม่รับ** — `status` คำนวณจาก `ERROR_HTTP_STATUS[code]` ใน contracts เสมอ: `new AppError(code, message, { details?, cause? })`                                                                                     | คู่มือให้ `AppError(code, status, message)` ซึ่งทำให้ code กับ status ขัดกันได้ (`NOT_FOUND` + 500) และตาราง `docs/04` §7 มีที่เดียวคือ contracts                                                                                  |
| N17 | `NODE_ENV` มีค่าเริ่มต้นไหม                   | **ไม่มี ต้องกำหนดเสมอ** (`development`/`test`/`production`) ถ้าไม่มี boot ล้ม                                                                                                                                            | เพิ่มเอง เพราะ PLAN-005 ใช้ `NODE_ENV !== "production"` เปิด login ปลอม ถ้ามีค่าเริ่มต้น `development` การ deploy ที่ลืมตั้งจะเปิดประตูหลัง Dockerfile ตั้ง `production` ให้แล้วจึงไม่กระทบ container                                      |
| N18 | test ของ service ได้ env จากไหน           | `vitest.config.ts` ของแต่ละ service ตั้ง `test.env` เป็นค่าปลอมที่ไม่ใช่ secret และ `DATABASE_URL` มาจาก `TEST_DATABASE_URL` หรือ `mendwell_<service>_test` เท่านั้น **ห้ามอ่าน `DATABASE_URL` ของ shell**                       | เพิ่มเอง เพราะ `env.ts` parse ตอน import ถ้า test ไม่มี env จะล้มใน CI (CI ตั้งแค่ `DATABASE_URL`, `JWT_SECRET`, `INTERNAL_JWT_SECRET`, `VAT_RATE`) และกันไม่ให้ test ชี้ไป dev DB ตาม `docs/07` §3                              |
| N19 | `X-Request-Id`                           | service ภายในใช้ค่าที่ส่งมาถ้าตรง `^[A-Za-z0-9._:-]{1,128}$` ไม่งั้นสร้างใหม่ (`crypto.randomUUID()`); **gateway ไม่เชื่อค่าจากภายนอก** สร้างใหม่ทุก request (`trustIncomingRequestId: false`)                                      | คู่มือให้ใช้ค่าที่ส่งมาทุกกรณี แต่ `docs/02` §9 บอกว่า gateway เป็นผู้สร้าง และค่าที่ไม่ตรวจรูปแบบเขียนลง log ได้ (log injection)                                                                                                          |
| N20 | logger                                   | เขียน access log เอง (JSON 1 บรรทัดต่อ request) และ log **route pattern** (`/public/tickets/:token`) **ไม่ใช่ path จริง**                                                                                               | คู่มือใช้ `hono/logger` ตาม `docs/02` §9 แต่มันพิมพ์ path จริงซึ่งมี `public_token` ใน URL ขัดกับ ADR-0008 "ไม่เก็บ token ใน log"                                                                                                  |
| N21 | route ที่แยกไฟล์ได้ error envelope เดียวกันไหม | ต้องสร้างด้วย `createRouter()` ของ service-kit (ติด `defaultHook` ให้) ห้าม `new OpenAPIHono()` เอง                                                                                                                     | เพิ่มเอง `defaultHook` ของ app แม่ **ไม่ถูกส่งต่อ** ไปยัง router ลูกที่ mount ด้วย `app.route()` ถ้าไม่ทำ validation error ใน module จะออกเป็นรูปแบบดิบของ Zod                                                                      |
| N22 | auth ของ service ภายใน เปิดเมื่อไร          | `createApp({ internalJwtSecret })` ติด `internalAuth()` ให้ **ทุก path ยกเว้น `/health`** (secure by default) เจ้าของ route เพิ่มแค่ `requireIssuer`/`requireRole`                                                        | คู่มือให้แต่ละ route ติดเอง ซึ่งลืมได้และ route ที่ลืมจะเปิดโล่ง                                                                                                                                                                  |
| N23 | กติกาตรวจ JWT                             | HS256 เท่านั้น, **ต้องมี `exp`**, ไม่ตรวจ `iat` (ดูเหตุผลด้านล่าง), claims ผ่าน Zod, `iss` ไม่อนุญาต → 403                                                                                                                     | คู่มือบอกว่าใช้ `hono/jwt` ได้เลย ตรวจแล้วว่า `verify` ของ hono **ไม่ปฏิเสธ token ที่ไม่มี `exp`** (ตรวจเฉพาะเมื่อมี) และบังคับให้ส่ง `alg` และตรวจ `iat` แบบไม่มี leeway จึงต้องมีชั้นของเราคลุม                                               |
| N24 | service client แปลง error ปลายทางอย่างไร  | ดูข้อ 3.4: `404`/`409` ที่เป็น envelope ถูกต้องและ code อยู่ในรายการ domain → ส่ง code เดิม; `400/401/403`/5xx/ผิดรูปแบบ → `UPSTREAM_ERROR` (502) พร้อม `details.upstreamStatus`; ต่อไม่ได้/timeout → `UPSTREAM_UNAVAILABLE` (503) | คู่มือให้ส่ง code เดิมทุก envelope แต่ถ้า inventory ตอบ `403 FORBIDDEN` เพราะ secret ผิด ผู้ใช้จะเห็น 403 เหมือนไม่มีสิทธิ์ ทั้งที่เป็นความผิดของระบบ จึงเปลี่ยนเป็น 502                                                                         |
| N25 | เปิดพอร์ตและปิดอย่างไร                       | service-kit มี `startServer()` (ครอบ `@hono/node-server` + ปิด server และ pool เมื่อได้ `SIGINT`/`SIGTERM`) → เพิ่ม dependency `@hono/node-server` ให้ service-kit (^1.14.0 เหมือนที่ทุก service ใช้อยู่ ติดตั้งแล้ว 1.19.19)        | เพิ่มเอง ทำให้ `index.ts` ของทุก service เหมือนกันและสั้น เพื่อเพื่อนร่วมทีมไม่ต้องแตะ                                                                                                                                             |
| N26 | role ของผู้ใช้อยู่ที่ไหน                        | เพิ่ม `UserRoleSchema` (`ADMIN`,`STAFF`,`TECHNICIAN` ตาม `docs/03` §2) ใน `packages/contracts/src/enums.ts`; service-kit ต่อยอดเป็น `InternalRole` (เพิ่ม `SYSTEM`,`PUBLIC`)                                            | เพิ่มเอง `docs/03` §2 บอกว่า enum ที่หลายฝั่งรู้ต้องอยู่ใน contracts และ web ต้องใช้ใน S1                                                                                                                                        |
| N27 | pool ของ Postgres เมื่อ DB ล่ม              | `createDb` ติด `pool.on("error")` (ไม่งั้น `pg` โยน error ที่ไม่มีใครรับแล้ว process ตายเมื่อ Postgres หยุดขณะมี connection ว่าง) และตั้ง `connectionTimeoutMillis: 2000`                                                          | เพิ่มเอง จำเป็นต่อเกณฑ์ "ปิด Postgres แล้ว process ไม่ล้ม และกลับมาเองเมื่อเปิด" ของคู่มือ §11 ข้อ 6                                                                                                                                |

เหตุผลเรื่อง `iat` (N23): hono ตรวจ `now < iat` โดยไม่มี leeway เมื่อ service อยู่คนละเครื่องและนาฬิกาเหลื่อมกัน 1–2 วินาที token ที่เพิ่งออกจะถูกปฏิเสธ ความปลอดภัยพึ่ง `exp` 60 วินาทีอยู่แล้ว จึงปิดการตรวจ `iat` ใน `verify` (ส่ง `iat: false`) ส่วน `exp` ตรวจเข้มงวด

## 3. สัญญาที่ล็อก (Executor ต้องทำให้ตรงตามนี้ ถ้าขัดกับความเป็นจริงของ library ให้หยุดและถาม)

### 3.1 รูปร่างของ `/health`

| กรณี                                 | HTTP | Body                                                  |
| ----------------------------------- | ---- | ----------------------------------------------------- |
| service ที่มี DB, DB ใช้ได้              | 200  | `{"status":"ok","service":"customer","db":"up"}`      |
| service ที่มี DB, DB ต่อไม่ได้/เกิน 2 วินาที | 503  | `{"status":"error","service":"customer","db":"down"}` |
| gateway (ไม่มี DB)                    | 200  | `{"status":"ok","service":"gateway"}` (ไม่มี key `db`)  |

- ไม่ต้องมี JWT, ไม่ใส่ข้อความ error หรือชื่อ host ใน body, ทุก response มี header `X-Request-Id`
- Zod schema `HealthResponseSchema` (`status: "ok"|"error"`, `service: string`, `db?: "up"|"down"`) export จาก service-kit เพื่อให้ gateway ใน PLAN-005 ใช้ parse

### 3.2 Internal JWT

HS256, secret = `INTERNAL_JWT_SECRET`, อายุ `INTERNAL_JWT_TTL_SECONDS = 60` ทุก token มี claims ครบ 6 ตัว:

| Claim  | ผู้ใช้ล็อกอิน (gateway)                 | ไม่ล็อกอิน: `/public/*`, `/auth/login` (gateway) | service → service               |
| ------ | ---------------------------------- | --------------------------------------------- | ------------------------------- |
| `iss`  | `"gateway"`                        | `"gateway"`                                   | ชื่อ service ผู้เรียก เช่น `"repair"` |
| `sub`  | user id (string, ไม่ว่าง)            | `"public"`                                    | ชื่อ service เดียวกับ `iss` (N8)    |
| `role` | `"ADMIN"`/`"STAFF"`/`"TECHNICIAN"` | `"PUBLIC"` (N8)                               | `"SYSTEM"`                      |
| `rid`  | request id                         | request id                                    | request id                      |
| `iat`  | วินาที (epoch)                       | เหมือนกัน                                       | เหมือนกัน                         |
| `exp`  | `iat + 60`                         | เหมือนกัน                                       | เหมือนกัน                         |

ไม่มี `aud` (ความเสี่ยงอยู่ข้อ 8) · `InternalRole = "ADMIN"|"STAFF"|"TECHNICIAN"|"SYSTEM"|"PUBLIC"`

### 3.3 API สาธารณะของ `@mendwell/service-kit` (export ผ่าน `src/index.ts` ทั้งหมด)

ตัวอย่างประกอบ signature ที่ล็อก (ชื่อ option ห้ามเปลี่ยนโดยไม่ถาม):

```ts
// constants.ts
const SERVICE_NAMES = ["gateway","identity","customer","repair","inventory","media"] as const;
type ServiceName = (typeof SERVICE_NAMES)[number];
const INTERNAL_JWT_TTL_SECONDS = 60;
const DEFAULT_UPSTREAM_TIMEOUT_MS = 3000;
const MAX_UPSTREAM_RETRIES = 2;

// errors.ts
class AppError extends Error {
  readonly code: ErrorCode; readonly status: number; readonly details?: unknown;
  constructor(code: ErrorCode, message: string, options?: { details?: unknown; cause?: unknown });
}
function isAppError(e: unknown): e is AppError;
function toErrorEnvelope(err: unknown, requestId: string): { status: number; body: ErrorEnvelope };
const validationHook: Hook<any, any, any, any>; // ใช้เป็น defaultHook

// request-id.ts
const REQUEST_ID_HEADER = "X-Request-Id";
function requestId(options?: { trustIncoming?: boolean }): MiddlewareHandler<AppEnv>; // ตั้ง c.var.requestId

// env.ts
const baseEnvSchema: ZodObject<{ NODE_ENV; PORT; INTERNAL_JWT_SECRET }>; // extend ได้
const databaseUrlSchema: ZodString; // ^postgres(ql)?://
function parseEnv<T extends ZodType>(schema: T, options?: {
  source?: Record<string, string | undefined>;  // default process.env
  exit?: (code: number) => never;               // default process.exit (ใช้ใน test)
}): z.output<T>;

// db.ts
function createDb<S extends Record<string, unknown> = Record<string, never>>(
  url: string,
  options?: { schema?: S; max?: number },
): { db: NodePgDatabase<S>; pool: Pool; checkDb: () => Promise<void> };

// health.ts
const HealthResponseSchema; type HealthResponse;

// app-factory.ts
type AppEnv = { Variables: { requestId: string; internal: InternalClaims } };
type CreateAppOptions = {
  service: ServiceName;
  checkDb?: () => Promise<void>;        // ถ้ามี → /health มี key db
  internalJwtSecret?: string;           // ถ้ามี → ติด internalAuth() ทุก path ยกเว้น healthPaths
  allowedIssuers?: string[];            // ค่าเริ่มต้นสำหรับ internalAuth ที่ติดให้ (ไม่ระบุ = ทุก iss)
  trustIncomingRequestId?: boolean;     // default true; gateway = false
  healthPaths?: string[];               // default ["/health"]; gateway เพิ่ม "/api/v1/health" ใน PLAN-005
  healthTimeoutMs?: number;             // default 2000
  log?: (line: string) => void;         // default console.log (test ฉีดเพื่อตรวจ)
};
function createApp(options: CreateAppOptions): OpenAPIHono<AppEnv>;
function createRouter(): OpenAPIHono<AppEnv>; // มี defaultHook = validationHook

// internal-auth.ts
const InternalRoleSchema; type InternalRole;
const InternalClaimsSchema; type InternalClaims = { iss: string; sub: string; role: InternalRole; rid: string };
function signInternalJwt(claims: InternalClaims, secret: string, options?: { issuedAt?: number; ttlSeconds?: number }): Promise<string>;
function verifyInternalJwt(token: string, secret: string): Promise<InternalClaims & { iat: number; exp: number }>; // throw AppError UNAUTHENTICATED
function internalAuth(options: { secret: string; allowedIssuers?: string[] }): MiddlewareHandler<AppEnv>;
function requireIssuer(...issuers: string[]): MiddlewareHandler<AppEnv>; // 403 ถ้า iss ไม่อยู่ในรายการ
function requireRole(...roles: InternalRole[]): MiddlewareHandler<AppEnv>; // 403 ถ้า role ไม่อยู่ในรายการ

// service-client.ts
type ServiceClientOptions = {
  service: ServiceName;   // ปลายทาง (ไปอยู่ใน details.service)
  caller: ServiceName;    // ผู้เรียก (iss และ sub)
  baseUrl: string;
  secret: string;         // INTERNAL_JWT_SECRET
  timeoutMs?: number;     // default 3000 ต่อครั้ง
  retryDelayMs?: number;  // default 100 คูณสองทุกครั้ง (test ส่ง 0)
  fetch?: typeof fetch;   // default globalThis.fetch (test ฉีด)
};
type CallOptions<S extends ZodType> = {
  schema: S;              // parse response ถูกต้องเท่านั้นถึงคืนค่า
  requestId: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  idempotent?: boolean;   // POST/PUT/PATCH/DELETE ต้องระบุ true ถึงจะ retry; GET retry เสมอ
  timeoutMs?: number;
  as?: { sub: string; role: InternalRole }; // default { sub: caller, role: "SYSTEM" }
};
interface ServiceClient {
  get<S extends ZodType>(path: string, o: CallOptions<S>): Promise<z.output<S>>;
  post<S extends ZodType>(path: string, o: CallOptions<S>): Promise<z.output<S>>;
}
function createServiceClient(options: ServiceClientOptions): ServiceClient;

// server.ts
function startServer(
  app: { fetch: (request: Request) => Response | Promise<Response> },
  options: { service: ServiceName; port: number; onShutdown?: () => Promise<void> },
): ServerType; // ServerType จาก @hono/node-server; ปิดเมื่อได้ SIGINT/SIGTERM แล้วเรียก onShutdown
```

**พฤติกรรมที่ล็อก**

- `createApp` ลงทะเบียนตามลำดับนี้ (ลำดับมีผล): `requestId` → access log → `onError` + `notFound` → route `healthPaths` → `internalAuth` (ถ้ามี secret)
- `onError` ผ่าน `toErrorEnvelope`: `AppError` → ตาม code; `HTTPException` 400/413/415/422 → `400 VALIDATION_ERROR` (`details: { reason }`), 401→`UNAUTHENTICATED`, 403→`FORBIDDEN`, 404→`NOT_FOUND`, 429→`RATE_LIMITED`, อื่นๆ → `500 INTERNAL_ERROR`; error อื่นทุกชนิด → `500 INTERNAL_ERROR` ข้อความคงที่ `"Internal server error"` **ไม่มี stack และไม่มีข้อความเดิม** ใน body; `notFound` → `404 NOT_FOUND`; ทุก response (รวม error) มี `X-Request-Id` และ `error.requestId`
- `validationHook`: `details` เป็น array ของ `{ in: "json"|"query"|"param"|"header"|"form"|"cookie", path: string, message: string }` (path เชื่อมด้วยจุด เช่น `items.0.quantity`) ไม่ใส่ค่าที่ผู้ใช้ส่งมา; body เป็น JSON เสีย → `400 VALIDATION_ERROR` เช่นกัน; `Content-Type` ผิด (zod-openapi โยน 415) → `400 VALIDATION_ERROR` `details: { reason: "unsupported_media_type" }`
- access log: บรรทัดเดียว JSON `{"level","msg":"request","service","requestId","method","route","status","durationMs"}` โดย `route` มาจาก pattern ที่ match (`routePath`/`matchedRoutes` จาก `hono/route`; ไม่ match ใช้ `"(unmatched)"`) ห้ามมี path จริง, query, header, body; ไม่ log `/health` ที่ตอบ 200; error 500 log เพิ่ม `err.name` และ `err.message` (stack เฉพาะ `NODE_ENV !== "production"`)
- `internalAuth`: อ่าน `Authorization: Bearer <token>` (scheme ไม่แยกตัวพิมพ์) → ไม่มี/รูปแบบผิด/ลายเซ็นผิด/หมดอายุ/ไม่มี `exp`/claims ไม่ผ่าน Zod → `401 UNAUTHENTICATED` (message เดียวกันทุกกรณี ไม่บอกสาเหตุ); `iss` ไม่อยู่ใน `allowedIssuers` → `403 FORBIDDEN`; ผ่านแล้ว `c.set("internal", claims)`
- `requireIssuer`/`requireRole` ถ้าไม่มี claims ใน context (ไม่ได้ติด `internalAuth`) → `401 UNAUTHENTICATED`
- `createDb`: ไม่ต่อ DB ตอนสร้าง; `new Pool({ connectionString, max: options.max ?? 10, connectionTimeoutMillis: 2000 })`; `pool.on("error")` log `{"level":"error","msg":"pg pool error","code":<err.code ?? err.name>}` เท่านั้น; `checkDb()` = `pool.query("select 1")` ที่ reject เมื่อต่อไม่ได้
- `createServiceClient` ตามตาราง:

| ผลจากปลายทาง                                                                                                                               | ผล                                                                          | retry                  |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ---------------------- |
| 2xx และ body ผ่าน `schema`                                                                                                                  | คืนค่าที่ parse แล้ว                                                             | —                      |
| ต่อไม่ได้ / timeout                                                                                                                           | `UPSTREAM_UNAVAILABLE` `details: { service, reason: "network"\|"timeout" }` | ใช่ (ถ้า GET/idempotent) |
| 5xx                                                                                                                                        | `UPSTREAM_ERROR` `details: { service, upstreamStatus }`                     | ใช่ (ถ้า GET/idempotent) |
| 2xx แต่ body ไม่ใช่ JSON หรือไม่ผ่าน `schema`                                                                                                    | `UPSTREAM_ERROR` `details: { service, reason: "invalid_response" }`         | ไม่                     |
| 404 หรือ 409 พร้อม envelope ถูกต้อง และ code เป็น `NOT_FOUND`/`INVALID_TRANSITION`/`INSUFFICIENT_STOCK`/`PHONE_EXISTS`/`QUOTATION_NOT_EDITABLE` | `AppError` ด้วย code, message และ `details` เดิมของปลายทาง                    | ไม่                     |
| 400/401/403/429 หรือ 4xx อื่น หรือไม่มี envelope                                                                                                 | `UPSTREAM_ERROR` `details: { service, upstreamStatus, upstreamCode? }`      | ไม่                     |

retry สูงสุด `MAX_UPSTREAM_RETRIES = 2` (รวม 3 ครั้ง) หน่วง `retryDelayMs`, `retryDelayMs*2`; **POST ที่ไม่ได้ระบุ `idempotent: true` ถูกเรียกครั้งเดียว**; ส่ง `X-Request-Id`, `Authorization: Bearer <jwt สร้างใหม่ต่อการเรียก>`, `Accept: application/json` (และ `Content-Type: application/json` เมื่อมี body); timeout ด้วย `AbortSignal.timeout`; ไม่ตาม redirect (`redirect: "error"`); **ห้าม log หรือใส่ token/URL เต็ม/body ใน error `details`**

### 3.4 คู่มือเพื่อนร่วมทีม: เพิ่ม route โดยไม่แก้ service-kit

เจ้าของ service เขียนเฉพาะ 3 ที่ — schema ใน contracts (มีแล้วสำหรับ internal API), route ใน `modules/<m>/<m>.route.ts`, แล้ว mount ใน `app.ts` (Executor เขียนสิ่งนี้ลง `docs/02` §5.1 เป็นตัวอย่างที่ผ่านการ typecheck จริงจาก `packages/service-kit/tests/recipe.test.ts`):

```ts
// services/customer/src/modules/devices/devices.route.ts   (ตัวอย่างประกอบ)
import { createRoute } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { AppError, createRouter, requireIssuer, requireRole } from "@mendwell/service-kit";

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
devicesRouter.use("/internal/devices/*", requireIssuer("repair"), requireRole("SYSTEM")); // issuer + role
devicesRouter.openapi(getDevice, async (c) => {
  const { id } = c.req.valid("param"); // validate แล้ว (ผิด → 400 VALIDATION_ERROR อัตโนมัติ)
  const device = await findDevice(id); // เรียก service ชั้นของตัวเอง
  if (!device) throw new AppError("NOT_FOUND", "Device not found"); // → 404 envelope
  return c.json(device, 200);
});
// app.ts:  app.route("/", devicesRouter);
```

ถ้า `createRoute({ middleware })` หรือ `devicesRouter.use(...)` แบบใดผ่าน typecheck ได้จริง ให้ Executor ใช้แบบที่ผ่านทั้งใน test และในเอกสาร ถ้าทั้งสองแบบไม่ผ่านให้หยุดและถาม

### 3.5 ไฟล์ที่เจ้าของ service ต้องไม่ต้องแตะเพื่อให้ skeleton ทำงาน

ใน `services/{customer,inventory,media}/src/` แผนนี้แตะเฉพาะ `env.ts`, `app.ts`, `index.ts`, `db/index.ts` (ไฟล์ `modules/**`, `db/schema.ts`, `db/seed.ts`, `lib/**` เป็นของเจ้าของทั้งหมด) เนื้อหาที่ล็อก (ตัวอย่างประกอบ ใช้กับ service ที่มี DB; เปลี่ยน `service` และเพิ่มตัวแปรตามข้อ 3.6):

```ts
// env.ts
export const envSchema = baseEnvSchema.extend({
  DATABASE_URL: databaseUrlSchema /* + ตามข้อ 3.6 */,
});
export type Env = z.infer<typeof envSchema>;
export const env = parseEnv(envSchema);
// db/index.ts
export const { db, pool, checkDb } = createDb(env.DATABASE_URL, { schema }); // import * as schema from "./schema"
// app.ts
export const app = createApp({
  service: "customer",
  internalJwtSecret: env.INTERNAL_JWT_SECRET,
  checkDb,
});
// index.ts
startServer(app, { service: "customer", port: env.PORT, onShutdown: () => pool.end() });
```

gateway: ไม่มี `db/index.ts`, `createApp({ service: "gateway", trustIncomingRequestId: false })` (ไม่ส่ง `internalJwtSecret` เพราะ gateway เป็นด่านหน้า ไม่ใช่ผู้รับ internal JWT), `startServer(app, { service: "gateway", port: env.PORT })`

### 3.6 Env ของแต่ละ service (ตรงกับ `.env.example` และ `docker-compose.yml`)

| Service     | ตัวแปรนอกเหนือจาก `baseEnvSchema` (`NODE_ENV`, `PORT`, `INTERNAL_JWT_SECRET`)                                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gateway`   | `JWT_SECRET` (secret ≥16 ตัวอักษร), `IDENTITY_SERVICE_URL`, `CUSTOMER_SERVICE_URL`, `REPAIR_SERVICE_URL`, `INVENTORY_SERVICE_URL`, `MEDIA_SERVICE_URL` (`z.url()`)                                                                                     |
| `identity`  | `DATABASE_URL`, `JWT_SECRET` (≥16), `JWT_EXPIRES_IN` (`z.string().regex(/^\d+[smhd]$/)`)                                                                                                                                                             |
| `customer`  | `DATABASE_URL`                                                                                                                                                                                                                                       |
| `repair`    | `DATABASE_URL`, `CUSTOMER_SERVICE_URL`, `INVENTORY_SERVICE_URL`, `WEB_URL` (`z.url()`), `VAT_RATE` (`z.coerce.number().min(0).max(1)`), `APPROVAL_RECONCILE_INTERVAL_SECONDS`, `APPROVAL_STUCK_AFTER_SECONDS` (`z.coerce.number().int().positive()`) |
| `inventory` | `DATABASE_URL`                                                                                                                                                                                                                                       |
| `media`     | `DATABASE_URL`, `S3_ENDPOINT` (`z.url()`), `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` (`z.string().min(1)`)                                                                                                                          |

`baseEnvSchema`: `NODE_ENV: z.enum(["development","test","production"])` (ไม่มี default, N17), `PORT: z.coerce.number().int().min(1).max(65535)`, `INTERNAL_JWT_SECRET: z.string().min(16)` · ห้ามบังคับ `TEST_DATABASE_URL` ใน schema · `parseEnv` เมื่อผิด: พิมพ์ `Invalid environment: <NAME> (missing|invalid), ...` ทาง stderr แล้ว `exit(1)` **ไม่พิมพ์ค่าและไม่พิมพ์ข้อความของ Zod**

## 4. ขอบเขต

**ทำ**

- `packages/service-kit`: เขียนทุกไฟล์ใน `src/` ตามข้อ 3.3, เพิ่ม vitest + script `test`, เพิ่ม dependency `@hono/node-server`, test ครบตามข้อ 5.2
- `packages/contracts`: เพิ่ม `UserRoleSchema` (N26) พร้อม test เล็กๆ
- `services/*` ทั้ง 6: `env.ts`, `app.ts`, `index.ts`, `db/index.ts` (5 service ที่มี DB), `vitest.config.ts` (ตั้ง `test.env`), `tests/integration/health.test.ts`, และเอา `--passWithNoTests` ออกจาก script `test`
- `services/repair/.env.example` บรรทัด 19 (N12)
- docs ตามข้อ 6

**ไม่ทำ:** route จริงของ service ใดๆ, gateway route table / `/health/all` / session / login ปลอม (PLAN-005), `apps/web`, OpenAPI `/docs` `/openapi.json` และ Scalar (S0-08 — ถ้าจะทำต่อ ให้เพิ่ม `/docs` กับ `/openapi.json` เข้ารายการ path ที่ไม่ต้องใช้ JWT ใน `createApp` ในแผนนั้น), rate limit, `ticket-transitions.ts`, `ci.yml` (ไม่ต้องแก้ ดูข้อ 6), การแก้ N13

## 5. ขั้นตอนและไฟล์

### 5.1 ขั้นตอน (checklist)

อ่านก่อน: `docs/sprints/sprint-0-guide.md` §4–§6 §12–§13, `docs/02-architecture.md` §5–§7 §9, `docs/04-api-design.md` §7, ADR-0008, ADR-0009, ADR-0010

- [x] 1. contracts: เพิ่ม `UserRoleSchema`/`UserRole` ใน `enums.ts` (ค่าตรง `docs/03` §2) และ `tests/enums.test.ts`
- [x] 2. service-kit config: เพิ่ม `"test": "vitest run"`, devDependency `vitest ^3.2.0`, dependency `@hono/node-server ^1.14.0`; `tsconfig.json` เพิ่ม `tests` และ `vitest.config.ts` ใน `include` และ `"types": ["node"]`; สร้าง `vitest.config.ts` (environment node); รัน `pnpm install`
- [x] 3. `constants.ts`, `errors.ts`, `request-id.ts`, `logger.ts`, `env.ts`, `db.ts`, `health.ts` พร้อม test ของแต่ละไฟล์
- [x] 4. `internal-auth.ts` และ `app-factory.ts` (ต้องเสร็จก่อน `service-client.ts` เพราะ type `AppEnv`/`InternalClaims`) พร้อม test
- [x] 5. `service-client.ts`, `server.ts`, `index.ts` พร้อม test และ `tests/recipe.test.ts` (ตัวอย่างข้อ 3.4 ที่ใช้ schema จริงจาก contracts: `GetDeviceParamsSchema`, `DeductionBodySchema`)
- [x] 6. `pnpm build:packages` (ต้องผ่านการสร้าง `.d.ts` ของ `OpenAPIHono<AppEnv>` ถ้าเจอ TS2742 ให้ใส่ return type ที่ระบุชัดเจนแทนการเดา)
- [x] 7. 6 service: เขียน 4 ไฟล์ตามข้อ 3.5–3.6, `vitest.config.ts`, `tests/integration/health.test.ts`, แก้ script `test`
- [x] 8. แก้ docs ตามข้อ 6
- [x] 9. ตรวจตามข้อ 7

### 5.2 Test ที่ต้องเขียน

**`packages/service-kit/tests/`** (ไม่ต้องใช้ Postgres หรือพอร์ต; ใช้ `app.request()`; เวลา/หน่วงใช้ `retryDelayMs: 0` และ timeout สั้น ไม่ใช้ fake timers ถ้าไม่จำเป็น)

| ไฟล์                      | เคสขั้นต่ำ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `errors.test.ts`         | ทุก `ErrorCode` สร้าง `AppError` แล้ว `status` ตรง `ERROR_HTTP_STATUS`; `toErrorEnvelope` ของ `AppError`, `HTTPException` (400/401/403/404/415/418), `Error` ธรรมดา, ค่าที่ไม่ใช่ Error (`throw "x"`) — ผลผ่าน `ErrorEnvelopeSchema.parse` ทุกกรณี และ body ของ 500 ไม่มีข้อความหรือ stack เดิม                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `request-id.test.ts`     | ส่งค่าถูกรูปแบบ → ได้ค่าเดิมใน header และ `c.var`; ไม่ส่ง → UUID ใหม่; ส่งค่ามีช่องว่าง/ยาว 200 ตัว/มี `\n` → ถูกทิ้งแล้วสร้างใหม่; `trustIncoming: false` → ทิ้งค่าที่ส่งมาเสมอ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `env.test.ts`            | env ถูก → ค่ามี type (`PORT` เป็น number); ผิด/ขาด → เรียก `exit(1)` ครั้งเดียว, stderr มีชื่อตัวแปรและไม่มีค่าที่ใส่ผิด (ใช้ค่า `SECRET-SENTINEL-123` ตรวจว่าไม่โผล่) ; ไม่มี `NODE_ENV` → ล้ม; `INTERNAL_JWT_SECRET` สั้นกว่า 16 → ล้ม                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `db.test.ts`             | `createDb("postgres://u:p@127.0.0.1:1/x")` ไม่ throw และไม่ต่อตอนสร้าง; `checkDb()` reject ภายใน ~3 วินาที; หลัง pool เกิด error ไม่มี unhandled error (process ไม่ล้ม); `pool.end()` ปิดได้                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `app-factory.test.ts`    | `/health` 200 (db up), 503 (checkDb reject), 503 เมื่อ checkDb ค้างเกิน `healthTimeoutMs`, ไม่มี key `db` เมื่อไม่ส่ง `checkDb`, body ตรง `HealthResponseSchema`; ทุก response มี `X-Request-Id` (รวม 404/500/400/401); route ที่ throw `AppError("INSUFFICIENT_STOCK")` → 409 + code + `details`; throw `Error("secret-detail")` → 500 และ body/`X-` header ไม่มี `secret-detail`; body ผิด schema → 400 พร้อม `details[]` ตามรูปแบบข้อ 3.3; JSON เสีย → 400; `Content-Type` ผิด → 400; access log: route `/public/tickets/:token` ถูก log เป็น pattern และ **ไม่มี token จริงใน log ทุกบรรทัด**, `/health` 200 ไม่ถูก log; `healthPaths` หลายค่าใช้ได้; ไม่ส่ง `internalJwtSecret` → ไม่มี auth                                               |
| `router.test.ts`         | route ที่สร้างด้วย `createRouter()` แล้ว mount ด้วย `app.route("/", router)` ได้ envelope `VALIDATION_ERROR` เหมือน app แม่; error ที่ throw ใน router ได้ envelope; middleware `internalAuth` ของ app แม่คลุม router ที่ mount ทีหลัง (ไม่มี token → 401); `/health` ไม่ต้องใช้ token                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `internal-auth.test.ts`  | sign → verify ได้ claims ครบ 6 ตัว และ `exp - iat = 60`; ไม่มี token / ไม่ใช่ Bearer / secret ผิด / หมดอายุ / **token ที่ไม่มี `exp`** / `alg: none` / `alg: HS512` / role ไม่รู้จัก / ขาด `rid` → 401 และ message เหมือนกันทุกกรณี; `iat` ในอนาคต 5 วินาทีต้องผ่าน (ยืนยัน N23); `iss` ไม่อยู่ใน `allowedIssuers` → 403; `requireIssuer` ผิด → 403; `requireRole` ผิด → 403, `PUBLIC` ถูกปฏิเสธโดย `requireRole("ADMIN","STAFF","TECHNICIAN")`; ไม่ติด `internalAuth` แต่ใช้ `requireRole` → 401; matrix ตาม `docs/07` §2 แถว Authorization                                                                                                                                                                                                   |
| `service-client.test.ts` | ใช้ `fetch` ฉีด/เซิร์ฟเวอร์ `node:http` ที่พอร์ต 0: สำเร็จ → ค่าที่ parse แล้ว และปลายทางได้ `Authorization` ที่ verify ได้ (`iss`=caller, `sub`=caller, `role`=SYSTEM, `rid`=requestId) กับ `X-Request-Id` เดียวกัน; `as` เปลี่ยน sub/role ได้; ปลายทางไม่ตอบ → `UPSTREAM_UNAVAILABLE` + `details.service` ภายใน `timeoutMs`+ค่าเผื่อ; GET ที่ล้ม 5xx → เรียก 3 ครั้งแล้ว `UPSTREAM_ERROR`; GET ที่ล้มแล้วสำเร็จครั้งที่ 2 → คืนค่า; POST ธรรมดา → 1 ครั้ง; POST `idempotent: true` → 3 ครั้ง; 409 `INSUFFICIENT_STOCK` พร้อม envelope → `AppError` code/details เดิมและไม่ retry; 403 พร้อม envelope → `UPSTREAM_ERROR` (N24); 200 แต่ผิด schema → `UPSTREAM_ERROR`; 200 แต่ไม่ใช่ JSON → `UPSTREAM_ERROR`; error ทุกตัวไม่มี token หรือ URL เต็มใน `message`/`details` |
| `server.test.ts`         | `startServer` ที่พอร์ต 0 ตอบ request จริงได้ และเรียก `onShutdown` ตอนปิด (ใช้ฟังก์ชันปิดที่ export ออกมาให้ test เรียก ไม่ต้องส่ง signal จริง)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `recipe.test.ts`         | ตัวอย่างข้อ 3.4 ทั้งชุดกับ `createApp` + `createRouter`: ไม่มี token 401; `iss=gateway` 403; `iss=repair` + `role=SYSTEM` 200 และ body ผ่าน `GetDeviceResponseSchema`; id ไม่ใช่ UUID → 400; ไม่พบ → 404 envelope; `DeductionBodySchema` กับ body ผิดรูป → 400 `details` ชี้ `items.0.quantity`                                                                                                                                                                                                                                                                                                                                                                                                                             |

**`packages/contracts/tests/enums.test.ts`:** `UserRoleSchema.options` เท่ากับ `["ADMIN","STAFF","TECHNICIAN"]` และปฏิเสธ `"SYSTEM"`

**`services/<name>/tests/integration/health.test.ts` ทั้ง 6 ตัว** (customer, identity, inventory, media, repair ใช้ Postgres จริงของ DB `_test`; gateway ไม่ใช้ DB): import `app` จาก `../../src/app`, เรียก `app.request("/health")` ตรวจ status 200 และ body ตรงข้อ 3.1 (ใส่ `service` ถูกชื่อ), มี `X-Request-Id`, และ route อื่น (`/anything`) ไม่มี token → 401 (gateway: 404 เพราะไม่มี auth)

### 5.3 ไฟล์ที่จะสร้าง / แก้ (รายการเต็ม — ไฟล์นอกตารางนี้ห้ามแตะ)

**contracts**

| ไฟล์                                      | สร้าง/แก้ | หมายเหตุ              |
| ---------------------------------------- | ------- | -------------------- |
| `packages/contracts/src/enums.ts`        | แก้      | เพิ่ม `UserRoleSchema` |
| `packages/contracts/tests/enums.test.ts` | สร้าง    |                      |

**service-kit**

| ไฟล์                                                 | สร้าง/แก้ | หมายเหตุ                                         |
| --------------------------------------------------- | ------- | ----------------------------------------------- |
| `packages/service-kit/package.json`                 | แก้      | script `test`, vitest, `@hono/node-server`      |
| `packages/service-kit/tsconfig.json`                | แก้      | include `tests`, `vitest.config.ts`; types node |
| `packages/service-kit/vitest.config.ts`             | สร้าง    |                                                 |
| `packages/service-kit/src/constants.ts`             | สร้าง    |                                                 |
| `packages/service-kit/src/errors.ts`                | แก้      | เขียนแทน stub                                    |
| `packages/service-kit/src/request-id.ts`            | แก้      |                                                 |
| `packages/service-kit/src/logger.ts`                | สร้าง    | access log                                      |
| `packages/service-kit/src/env.ts`                   | แก้      |                                                 |
| `packages/service-kit/src/db.ts`                    | แก้      |                                                 |
| `packages/service-kit/src/health.ts`                | สร้าง    | schema ของ `/health`                            |
| `packages/service-kit/src/internal-auth.ts`         | แก้      |                                                 |
| `packages/service-kit/src/app-factory.ts`           | แก้      |                                                 |
| `packages/service-kit/src/service-client.ts`        | แก้      |                                                 |
| `packages/service-kit/src/server.ts`                | สร้าง    | `startServer`                                   |
| `packages/service-kit/src/index.ts`                 | แก้      | re-export ทั้งหมด                                 |
| `packages/service-kit/tests/errors.test.ts`         | สร้าง    |                                                 |
| `packages/service-kit/tests/request-id.test.ts`     | สร้าง    |                                                 |
| `packages/service-kit/tests/env.test.ts`            | สร้าง    |                                                 |
| `packages/service-kit/tests/db.test.ts`             | สร้าง    |                                                 |
| `packages/service-kit/tests/app-factory.test.ts`    | สร้าง    |                                                 |
| `packages/service-kit/tests/router.test.ts`         | สร้าง    |                                                 |
| `packages/service-kit/tests/internal-auth.test.ts`  | สร้าง    |                                                 |
| `packages/service-kit/tests/service-client.test.ts` | สร้าง    |                                                 |
| `packages/service-kit/tests/server.test.ts`         | สร้าง    |                                                 |
| `packages/service-kit/tests/recipe.test.ts`         | สร้าง    |                                                 |
| `pnpm-lock.yaml`                                    | แก้      | จาก `pnpm install`                              |

**services** (ทำซ้ำสำหรับ `gateway`, `identity`, `customer`, `repair`, `inventory`, `media`; `db/index.ts` ไม่มีใน gateway)

| ไฟล์                                                | สร้าง/แก้ | หมายเหตุ                                         |
| -------------------------------------------------- | ------- | ----------------------------------------------- |
| `services/<name>/src/env.ts`                       | แก้      | ข้อ 3.5–3.6                                      |
| `services/<name>/src/app.ts`                       | แก้      |                                                 |
| `services/<name>/src/index.ts`                     | แก้      |                                                 |
| `services/<name>/src/db/index.ts`                  | แก้      | 5 service (ไม่รวม gateway)                       |
| `services/<name>/vitest.config.ts`                 | แก้      | เพิ่ม `test.env` (ค่าปลอม; ดูตัวอย่างข้างล่าง)          |
| `services/<name>/tests/integration/health.test.ts` | สร้าง    |                                                 |
| `services/<name>/package.json`                     | แก้      | `"test": "vitest run"` (ลบ `--passWithNoTests`) |
| `services/repair/.env.example`                     | แก้      | บรรทัด 19: §4 → §5 (N12)                         |

ค่า `test.env` (ตัวอย่างประกอบ): `PORT: "3000"`, `INTERNAL_JWT_SECRET: "test-internal-secret-0123456789"`, `JWT_SECRET: "test-session-secret-0123456789"`, URL เป็น `http://<ชื่อ>.test` (ไม่ต้องมีเซิร์ฟเวอร์จริง), `VAT_RATE: "0.07"`, `S3_*` เป็นค่าปลอม, `DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgres://mendwell:mendwell@localhost:5432/mendwell_<name>_test"` (user/password เป็นค่า dev เดียวกับ `.env.example` ที่เปิดเผยอยู่แล้ว)

**docs** — ดูข้อ 6

## 6. docs และ CI ที่ต้องแก้ให้สอดคล้อง

**`ci.yml`: ไม่แก้** ตรวจแล้วขั้น `pnpm --filter "./packages/*" --if-present test` (บรรทัด "Test shared packages") รัน service-kit ได้เองเมื่อมี script `test`; ขั้น "Test every service" ตั้ง `DATABASE_URL` และ `TEST_DATABASE_URL` เป็น DB `_test` ของแต่ละ service ซึ่งเข้ากับ N18; `JWT_SECRET`, `INTERNAL_JWT_SECRET`, `VAT_RATE` ที่ตั้งใน job ถูก `test.env` ทับเมื่อรัน test (ไม่ขัดกัน) การแก้ `package.json` ของ service-kit จะทำให้ job `docker-build` กับ `compose-validate` รันตาม paths-filter (ตั้งใจ ใช้เป็นการตรวจว่า dependency ใหม่ติดตั้งใน image ได้)

| ไฟล์ docs                            | แก้อะไร                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/02-architecture.md`           | §5 เพิ่มหัวข้อย่อย **5.1 เขียน route บน service-kit** (ตัวอย่างข้อ 3.4, ตาราง "ต้องเขียน/ไม่ต้องเขียน", กติกา `createRouter()`, ห้ามแก้ service-kit); §6 ใส่ตาราง claims ข้อ 3.2 และบอก `PUBLIC`; §9 แถว Error envelope เพิ่ม `requestId` ให้ตรง 04 §7, แถว Health ใส่รูปร่างและ HTTP status ข้อ 3.1, แถว Correlation บอกว่า gateway ไม่เชื่อค่าจากภายนอก (N19), แถว Logging บอก log route pattern (N20)         |
| `docs/04-api-design.md`             | §7 เพิ่มรูปแบบ `details` ของ `VALIDATION_ERROR` (array ของ `{in,path,message}`) และของ `UPSTREAM_*` (`{service,...}`); ข้อความใต้ตารางเรื่อง `service-client` บอกกติกา N24                                                                                                                                                                                                                |
| `docs/07-testing-strategy.md`       | §1 เพิ่มบรรทัดว่า test ของ `packages/*` อยู่ที่ `packages/<name>/tests/` และ CI รันใน job `quality` (N6); §2 แถว Authorization ชี้ไป `internal-auth.test.ts` เป็นตัวอย่าง matrix                                                                                                                                                                                                                |
| `docs/08-cicd-and-git-workflow.md`  | §4 หมายเหตุ `--passWithNoTests`: ตอนนี้ทุก service มี health test จึงเอา flag ออกแล้ว                                                                                                                                                                                                                                                                                                    |
| `docs/11-onboarding.md`             | §5 ลิงก์ไป `02` §5.1 ในประโยค "ห้ามแก้ `packages/service-kit` ตรงๆ" และบอกว่าถ้าต้องการสิ่งที่ service-kit ยังไม่มีให้เปิด Issue                                                                                                                                                                                                                                                                  |
| `docs/sprints/sprint-0-guide.md`    | §2 ตารางเพิ่มไฟล์ใหม่ (`constants`, `logger`, `health`, `server`); §4–§6 ปรับ signature ให้ตรงข้อ 3.3 (โดยเฉพาะ `AppError`, `createApp`, `createDb`, ค่า `/health`); §12 แถว "test ของ service-kit ไม่ถูกรันใน CI" ลบหรือเปลี่ยนเป็นแถว "ต้องมี `pnpm build:packages` ก่อน test ของ service"; §13 ทำเครื่องหมาย ✅ ที่ N6, N7, N8, เพิ่มแถว N16–N27 พร้อมอ้าง PLAN-004, แก้บรรทัดสรุปด้านบน (N6, N12 เสร็จถึงไหน) |
| `docs/sprints/sprint-0-1-issues.md` | ไม่ต้องแก้ Acceptance ของ S0-03/04/05 (ยังตรง) ติ๊กช่องที่ทำเสร็จเท่านั้นถ้า repo มีธรรมเนียมนั้น (ตรวจก่อน)                                                                                                                                                                                                                                                                                         |

## 7. เกณฑ์ผ่าน (Acceptance) และคำสั่งตรวจ

Executor รัน (PowerShell ที่โฟลเดอร์นอกสุด) — **ห้ามรัน `pnpm setup:env` และห้ามสร้างหรือแก้ไฟล์ `.env`**:

```powershell
pnpm install
pnpm format
pnpm lint
pnpm build:packages
pnpm --filter @mendwell/service-kit test
pnpm --filter "./packages/*" --if-present test
pnpm typecheck
pnpm db:up
pnpm --filter "./services/*" test
```

(`pnpm db:up` ต้องการ Docker; ถ้าไม่มี ให้รายงานว่าขั้น service test ไม่ได้รัน อย่าลบ test ออก ถ้า DB `_test` ไม่มีเพราะ volume เก่าไม่ได้รัน `init.sql` ให้รายงานตรงๆ)

- [x] ทุกคำสั่งข้างบนผ่าน และ `pnpm build` (ทั้ง repo) ผ่าน
- [x] test ของ service-kit ผ่านครบทุกเคสในข้อ 5.2 โดยไม่ต้องมี Postgres
- [x] script `test` ของทั้ง 6 service ไม่มี `--passWithNoTests` และทุก service มี `health.test.ts` ผ่าน
- [x] `grep` ทั้ง repo ไม่พบ `hono/logger` ใน `packages/service-kit/src` และ log ไม่มี path จริง (มี test คุม)
- [x] ตัวอย่างโค้ดใน `docs/02` §5.1 ตรงกับ `recipe.test.ts` (ไม่มี API ที่ไม่มีอยู่จริง)
- [x] ไม่มีไฟล์ใน `services/*/src/modules/**`, `db/schema.ts`, `db/seed.ts`, `lib/**` ถูกแก้
- [x] `git status` มีแต่ไฟล์ในข้อ 5.3 กับ docs ในข้อ 6 และไฟล์แผนนี้ ไม่มี `TODO.local.md` หรือ `.env*`
- [ ] **KumPong ตรวจเองบนเครื่อง** (Executor ทำไม่ได้เพราะห้ามสร้าง `.env`): `pnpm setup:env`, `pnpm db:up`, `pnpm dev` แล้ว `curl.exe -i http://localhost:3001/health` และพอร์ต 3101–3105 ตอบ `200` ตามข้อ 3.1; `docker compose stop postgres` แล้ว `curl.exe -i http://localhost:3102/health` ได้ `503` โดยที่ process ไม่ตาย; `docker compose start postgres` แล้วตอบ `200` เอง (ไม่ต้องรีสตาร์ต)

## 8. ข้อห้าม

- ห้ามแก้ไฟล์นอกตารางข้อ 5.3 และ docs ในข้อ 6 โดยเฉพาะ `services/*/src/modules/**`, `db/schema.ts`, `db/seed.ts`, `services/media/src/lib/**`, `services/repair/src/{clients,jobs,lib}/**`, `packages/contracts/src/schemas/**`, `packages/contracts/src/ticket-transitions.ts`, `apps/**`, `e2e/**`
- ห้ามเปลี่ยน schema ของ internal API ใน contracts และห้ามเปลี่ยนค่า enum เดิม (เพิ่มได้เฉพาะ `UserRoleSchema`)
- ห้ามเพิ่ม dependency นอกจาก `vitest` และ `@hono/node-server` ใน service-kit (เวอร์ชันตรงกับที่ repo ใช้)
- ห้ามแตะ `.github/workflows/*`, `docker/**`, `docker-compose.yml`, `TODO.local.md`, `.env*`; ห้ามรัน `pnpm setup:env`
- ห้าม commit/push/merge และห้ามรัน `gh` ที่เขียนข้อมูล (KumPong ตรวจ `git diff` เอง)
- ห้ามใส่ secret จริงหรือข้อมูลลูกค้าจริงใน test, log หรือเอกสาร ค่าใน `test.env` ต้องเป็นค่าปลอมที่ระบุข้างต้น
- ห้ามให้ service-kit หรือ service ใดพิมพ์ token, secret, `DATABASE_URL` หรือ body ของ request ลง log/response
- ห้ามเดา: ถ้า library (`hono`, `@hono/zod-openapi`, `pg`, `drizzle-orm`) ทำงานไม่ตรงข้อ 3 ให้หยุดและถาม ไม่เปลี่ยนสัญญาเอง

## 9. ความเสี่ยง / คำถามค้าง

ตรวจแล้วใน repo: service ทั้ง 6 และ service-kit ใช้ `hono ^4.9.0` (ติดตั้ง 4.13.27), `@hono/zod-openapi ^1.0.0` (1.6.4) มี `OpenAPIHono`, `createRoute`, `defaultHook`, `doc31`; `@hono/node-server` 1.19.19 export `serve`; `hono/jwt` export `sign`/`verify`; `hono/route` export `routePath`/`matchedRoutes`; `pg 8.23.1` มี ESM wrapper; `drizzle-orm 0.44.7` มี `drizzle()` ใน `drizzle-orm/node-postgres`; ทั้ง 5 service ที่มี DB ประกาศ `pg` และ `drizzle-orm` แล้ว (gateway ไม่ประกาศ ตรงตาม ADR-0010); ทุก service มี script `test` และ `vitest.config.ts` แล้ว; service-kit ยังไม่มี `vitest`/script `test`

**ไม่ได้ตรวจ (ต้อง Executor พิสูจน์ด้วย test หรือรายงาน)**

- ความหมายของ `routePath(c)` ใน middleware หลัง `await next()` (ชี้ handler สุดท้ายหรือ `*` ของ middleware) ถ้าได้ `*` ให้ใช้ `matchedRoutes(c)` เลือกรายการสุดท้ายที่ไม่ใช่ middleware; test เรื่อง token ในข้อ 5.2 ต้องจับกรณีผิดได้
- `createRoute({ middleware })` กับ `router.use(path, ...)` แบบไหนผ่าน typecheck โดยไม่ทำให้ type ของ handler เพี้ยน (ข้อ 3.4)
- การสร้าง `.d.ts` ของ service-kit ที่ return `OpenAPIHono<AppEnv>` (อาจเจอ TS2742 หรือใช้เวลานาน)
- พฤติกรรมของ `app.route()` ที่ router ลูกใช้ `onError`/`notFound`/middleware ของ app แม่ — คาดว่าใช่ตามเอกสาร Hono แต่ยังไม่ได้รัน (`router.test.ts` เป็นตัวพิสูจน์)
- `pg` ปิดโปรเซสเมื่อ pool error จริงตามที่เอกสารของ `pg` ระบุ — ยังไม่ได้ทดลอง (`db.test.ts` ครอบคลุมเพียงบางส่วน เพราะต้องมี connection ว่างที่ถูกตัดขาด; KumPong ตรวจด้วยข้อ "ปิด Postgres" ใน checklist)
- การ build Docker image หลังเพิ่ม dependency ให้ service-kit (`pnpm deploy --prod` ต้องรวม `@hono/node-server`) — CI job `docker-build` จะรันเพราะ `package.json` เปลี่ยน
- `tsx watch` บน Windows ส่ง `SIGTERM` ให้ process ตอนรีสตาร์ตหรือไม่ (ถ้าไม่ pool จะไม่ถูกปิดอย่างสะอาด ไม่กระทบความถูกต้อง)
- DB `_test` ในเครื่องที่สร้าง volume ไว้ก่อนมี `init.sql` ฉบับปัจจุบัน อาจไม่มี `mendwell_<service>_test` (service test จะล้มด้วย "database does not exist") วิธีแก้ดู `sprint-0-guide.md` §12

**ความเสี่ยงที่ตั้งใจยอมรับ**

- `/health` ตอบ 503 เมื่อ DB ล่ม ถ้า PaaS ใช้ path นี้เป็น health check อาจ restart container โดยไม่แก้อะไร ให้เลือก path ตอนตั้งค่า deploy ใน Sprint 5 (ทางออก: แยก liveness/readiness ภายหลัง ไม่ทำใน Sprint 0)
- token ไม่มี `aud` — token ที่ gateway ออกให้ใช้ได้กับทุก service ภายใน 60 วินาที ยอมรับตาม ADR-0009 (secret ร่วมอยู่แล้ว)
- retry ต่อครั้งมี timeout 3 วินาที ตามคู่มือ กรณีแย่สุดของ GET ที่ล้ม 3 ครั้งใช้ราว 9.3 วินาที ซึ่งนานกว่า "timeout 3 วินาที" ที่คนอ่านเข้าใจ ปรับเป็น deadline รวมได้ภายหลัง
- `startServer` ไม่ระบุ `hostname` จึงฟังทุก interface (หลีกเลี่ยงปัญหา `localhost` → `::1` บน Windows) service ภายในเปิดให้เครื่องอื่นใน LAN เห็นในโหมด dev โดยมี internal JWT ป้องกันทุก route ยกเว้น `/health`
- `N13` (web `strict: false`) ไม่อยู่ในแผนนี้ KumPong ควรตัดสินก่อน Sprint 1

---

## รายงานผล

ทำครบทั้ง 9 ข้อบน working tree ของ `main` — ไม่ได้ commit, push หรือรัน `gh` KumPong อนุมัติแผนนี้ในแชตเมื่อ 2026-12-15 (Executor เป็นคนเปลี่ยน `status` ให้ตามนั้น)

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 5.3, docs ในข้อ 6 และไฟล์แผนนี้ (`sprint-0-1-issues.md` ไม่แก้ เพราะ repo ไม่มีธรรมเนียมติ๊กช่อง)

**ผลตรวจ**

| การตรวจ                                                                       | ผล                                                                                                                                        |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm build`, `pnpm typecheck` | ผ่าน                                                                                                                                       |
| `pnpm test`                                                                   | ผ่าน: contracts 48, service-kit 110, gateway 3, อีก 5 service ตัวละ 2 — รันโดยตั้ง `DATABASE_URL` ของ shell ให้ผิด เพื่อยืนยันว่า test ไม่อ่านค่านั้น (N18) |
| `/health` จริงทั้ง 6 พอร์ต (`pnpm dev` ที่เปิดอยู่แล้วในเครื่อง)                          | 200 ตามข้อ 3.1; ปิด Postgres แล้ว 5 service ได้ 503 และ gateway ยัง 200                                                                        |
| ปิดแล้วเปิด Postgres ขณะ pool มี connection ว่าง                                   | process ไม่ตาย (PID เดิมทั้ง 5 ตัว) และกลับมา 200 เอง                                                                                           |
| Docker image ของ repair                                                       | build ได้, ขาด env แล้ว exit 1 โดยพิมพ์แค่ชื่อตัวแปร, `/health` 200, `docker stop` ปิดเองใน 0.5 วินาที                                               |

**คำตอบของเรื่องที่ข้อ 9 เขียนว่ายังไม่ได้ตรวจ**

- `routePath`: ใช้ `matchedRoutes` กับ `c.req.routeIndex` ได้ pattern ถูกต้อง แม้ request ถูก middleware ปฏิเสธ
- `router.use(path, requireIssuer(...), requireRole(...))` ผ่าน typecheck จึงใช้แบบนี้ทั้งใน test และ docs
- ไม่เจอ TS2742 ตอนสร้าง `.d.ts` และ router ลูกใช้ `onError`/auth ของ app แม่จริง

**ต่างจากแผน**

- **Log ของ error จาก database เข้มกว่าแผน:** พิมพ์แค่ code (เช่น `23505`) ไม่พิมพ์ `err.message` และ stack มีเฉพาะบรรทัด `at ...` เพราะข้อความของ Drizzle มีค่า parameter ของ query เช่นเบอร์ลูกค้า ซึ่งขัดกับข้อ 8
- **เหตุผลของ N21 ไม่ตรงกับเวอร์ชันที่ติดตั้ง:** `@hono/zod-openapi` 1.6.4 ส่งต่อ `defaultHook` ให้ router ลูกแล้ว แต่ยังใช้ `createRouter()` ตามแผน
- **เพิ่มจากแผน:** `throw` ค่าที่ไม่ใช่ `Error` ได้ 500 envelope (Hono ไม่ส่งให้ `onError`); service client ไม่รับ path ที่ไม่ขึ้นต้นด้วย `/`; ตอนปิด server รอ request ที่ค้างไม่เกิน 5 วินาที
- **test request id ที่มี `\n`:** ใช้ข้อความ `\\n` แทนการขึ้นบรรทัดจริง เพราะ `Headers` ไม่ยอมให้สร้าง

**ให้ KumPong ดูต่อ**

- อ่าน `internal-auth.ts` และ `service-client.ts` ก่อน merge เพราะทุก service พึ่งสองไฟล์นี้
- `ticket-transitions.ts:1` ยังอ้าง §3 (ควรเป็น §6) เพราะอยู่นอกขอบเขตของแผน (N12)
- PLAN-005 ต้องปรับให้ตรงกับแผนนี้: `createServiceClient` ใช้ทำ proxy ไม่ได้ (รับแค่ GET/POST และแปลง 400/403 เป็น 502), ค่า `db` เป็น `up`/`down`, คู่มืออยู่ที่ `docs/02` §5.1 และต้องกำหนดอายุ cookie

**ยังไม่ได้ตรวจ:** CI บน GitHub จริง, `pnpm setup:env` (แผนห้ามรัน) และ `tsx watch` บน Windows ส่ง `SIGTERM` ตอนรีสตาร์ตหรือไม่
