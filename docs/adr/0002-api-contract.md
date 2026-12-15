# ADR-0002 · Contract ระหว่าง service และ Web

**สถานะ:** Accepted — ยืนยันหลัง Spike เมื่อ 2026-12-15 (PLAN-006): web ใช้ **client ที่เขียนเองจาก Zod schema ใน contracts** ไม่ใช้ Hono RPC

## Context

อยากได้ "end-to-end type safety" และเอกสาร OpenAPI ที่ใช้โชว์ในพอร์ต; ตอนนี้มีหลาย service ที่ต้องเรียกกันและต้องตรงกัน

## Decision

1. request/response ทุกตัวนิยามด้วย **Zod** ใน `packages/contracts/src/schemas/` (หนึ่งไฟล์ต่อโดเมน, เจ้าของ service เป็นเจ้าของไฟล์)
   - **ข้อยกเว้น:** schema ของ internal API (`/internal/*`) ทุก service รวมอยู่ใน `internal.ts` ไฟล์เดียว เจ้าของคือ KumPong เพราะเป็นสัญญาระหว่างสองฝั่งที่ต้องล็อกพร้อมกัน — การแก้ต้องให้เจ้าของ service ผู้ให้บริการรีวิวด้วย (ตัดสินใจใน PLAN-003)
2. แต่ละ service ใช้ `@hono/zod-openapi` → validation + `/openapi.json` + Scalar UI ของตัวเอง
3. **Web** เรียกผ่าน gateway; type ของ request/response มาจาก `@mendwell/contracts` (web พึ่ง contracts ไม่พึ่ง service ใดๆ)
4. service เรียกกันผ่าน `service-client` ที่ parse response ด้วย schema ใน contracts

5. client ของ web เขียนเองจาก Zod schema ใน contracts ตามหัวข้อ [Client ของ web](#client-ของ-web-s1-12)

## ผล Spike: Hono RPC (`hc`) กับหลาย app

ทดลองกับ `hono` 4.13.27, `@hono/zod-openapi` 1.6.4, TypeScript 5.9.3 และ 2 app ที่สร้างด้วย `createApp()` จริง (โค้ดทดลองอยู่นอก repo และลบแล้ว)

| วิธี                                                                | ผล                                                                                        | หลักฐาน                                                          |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `hc` โดยไม่ให้ type                                                 | ใช้ไม่ได้                                                                                    | `error TS2339: Property '$get' does not exist on type 'never'.` |
| type ของ app ที่ mount แบบที่เราใช้ ([02 §5.1](../02-architecture.md)) | ใช้ไม่ได้ เพราะ `app.route(...)` ที่เขียนเป็นคนละบรรทัดไม่เปลี่ยน type ของ `app`                     | `error TS2571: Object is of type 'unknown'.`                    |
| type ของ app ที่เขียนต่อกันเป็น chain ทั้งหมด                             | type ถูกต้องทั้ง 2 app และเรียกได้จริง แต่ **ต้อง import type จาก service** จึงไม่ผ่านข้อจำกัดของ ADR นี้ | type ตรงกับ `AuthUser` และ `GetDeviceResponse`                   |
| ประกาศ route กับ app จำลองไว้ใน contracts แล้วส่งออกเฉพาะ type        | **ใช้ได้** โดยไม่ import จาก service                                                         | type ตรงทั้ง 2 app                                                |

`hc` ไม่ตรวจ response ตอนรัน: เมื่อ server ตอบ `{ nope: 1 }` แทนข้อมูล user `hc` คืนค่านั้นออกมาโดยไม่มี error ส่วน `GetMeResponseSchema` ไม่รับ และเมื่อได้ 400 `hc` ไม่ throw ผู้เรียกต้องแปลง error envelope เอง

**คำตัดสิน:** ใช้ `hc` ได้ทางเทคนิคด้วยวิธีสุดท้าย แต่ไม่เลือก เพราะ

- contracts ต้องพึ่ง `hono` และ `@hono/zod-openapi` และ web ต้องพึ่ง `hono`; ตอนนี้ contracts พึ่งแค่ `zod`
- ทุก route ต้องย้ายมาประกาศใน contracts พร้อม app จำลองที่มีไว้เพื่อ type อย่างเดียว
- ยังต้องเขียนส่วนตรวจ response และแปลง error เองอยู่ดี ซึ่งเป็นงานเกือบทั้งหมดของ client

ไม่เลือก generate จาก `/openapi.json` (`openapi-typescript`) เพราะได้แค่ type ที่ซ้ำกับ contracts และไม่ตรวจ response ตอนรัน (ข้อนี้ประเมินจากวิธีทำงาน ไม่ได้ทดลอง)

## Client ของ web (S1-12)

อยู่ที่ `apps/web/src/lib/api-client.ts` ใช้ `fetch` กับ schema ใน `@mendwell/contracts` ไม่ต้องเพิ่ม dependency (รูปร่างนี้ผ่าน typecheck แล้วทั้งแบบ strict และไม่ strict)

```ts
import { type ErrorCode, ErrorEnvelopeSchema } from "@mendwell/contracts";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** Every Zod schema fits, so web does not need zod itself. */
type Schema<T> = { parse(value: unknown): T };

type RequestOptions = {
  query?: Record<string, string | number | boolean | undefined>; // undefined is left out
  body?: unknown; // sent as JSON
  signal?: AbortSignal;
};

export class ApiError extends Error {
  readonly status: number; // 0 when there was no answer
  readonly code: ErrorCode | "NETWORK_ERROR" | "INVALID_RESPONSE";
  readonly details?: unknown;
  readonly requestId?: string;
}

// path is without /api/v1, e.g. "/auth/me"
export function apiRequest<T>(
  method: Method,
  path: string,
  schema: Schema<T>,
  options?: RequestOptions,
): Promise<T>;
// null = the answer has no body (204)
export function apiRequest(
  method: Method,
  path: string,
  schema: null,
  options?: RequestOptions,
): Promise<void>;
```

ตัวอย่างการใช้ ให้แยกฟังก์ชันตามโดเมน เช่น `apps/web/src/lib/auth-api.ts`:

```ts
export const login = (body: LoginBody) =>
  apiRequest("POST", "/auth/login", LoginResponseSchema, { body });
export const getMe = () => apiRequest("GET", "/auth/me", GetMeResponseSchema);
export const logout = () => apiRequest("POST", "/auth/logout", null);
```

**สิ่งที่ `apiRequest` ต้องทำ**

1. เรียก `/api/v1` + path ของโดเมนเดียวกัน cookie ไปเองเพราะเป็น same-origin ([02 §8](../02-architecture.md))
2. ได้ 2xx → `schema.parse(await res.json())` แล้วคืนค่าที่ parse แล้ว ไม่คืน JSON ดิบ; ถ้า parse ไม่ผ่านให้ throw `ApiError` code `INVALID_RESPONSE`
3. ได้ status อื่น → `ErrorEnvelopeSchema.safeParse(body)` ถ้าผ่านให้ throw `ApiError` ที่มี `code`, `message`, `details` และ `requestId` จาก envelope ถ้าไม่ผ่าน (เช่นหน้า error ของ Next ตอนต่อ gateway ไม่ได้) ให้ใช้ `INVALID_RESPONSE` พร้อม status จริง
4. `fetch` ล้มเหลว → `ApiError` code `NETWORK_ERROR`, status 0
5. ไม่ retry และไม่พาไปหน้า login เอง ให้ผู้เรียกดู `code`: `UNAUTHENTICATED` แปลว่าต้อง login ใหม่ หรือ login ผิด ([04 §7](../04-api-design.md))

**Server Component** (หน้า portal) ใช้ path แบบ relative กับ `fetch` ไม่ได้ ฝั่ง server ต้องต่อด้วย `API_URL` ซึ่งเป็นตัวแปรเดียวกับใน `next.config.ts` ห้ามตั้งเป็น `NEXT_PUBLIC_*` เพราะ URL ของ gateway จะไปอยู่ใน bundle ของเบราว์เซอร์

## Consequences

- ✅ เปลี่ยน schema ที่ contracts แล้วทั้ง provider/consumer/web แดงที่ typecheck ทันที
- ✅ web ไม่ผูกกับโค้ด service ใดๆ (ไม่มี `import type` ข้ามไปยัง service)
- ✅ response ที่ไม่ตรง contract ถูกจับได้ตอนรันที่ client ไม่ใช่พังลึกใน UI
- ⚠️ method และ path ใน client ของ web เป็น string ที่ compiler ไม่ตรวจกับ route จริง จึงให้เขียนไว้ที่เดียวต่อ endpoint ในไฟล์ของโดเมน
- ⚠️ gateway เป็นจุดรวมการ route — route table ต้องตรงกับ contracts (มี contract test)

## Alternatives

- **tRPC:** เปลี่ยนจาก REST ทำให้เสียเอกสาร OpenAPI และไม่ตรงกับ Hono ที่ล็อกไว้
- **เขียน type ซ้ำในแต่ละ service:** เสี่ยงไม่ตรงกัน — ตรงข้ามกับเหตุผลที่ใช้ monorepo
