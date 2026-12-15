---

id: PLAN-005
title: S0-06/07/09 gateway route table, /health/all, Next rewrite และ login ชั่วคราวสำหรับ dev
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5 # ปรับให้ตรงกับ PLAN-004 ที่ทำเสร็จแล้วโดย claude-opus-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0008, ADR-0009, ADR-0010]
---

# PLAN-005 · gateway และ web proxy (S0-06, S0-07, S0-09)

## 1. เป้าหมาย

เปิดเว็บที่พอร์ต 3000 แล้วเรียก `/api/v1/...` ผ่าน gateway ไปถึงทุก service ได้ และพี่นอร์ทเริ่มทำ API client (S1-12) กับหน้า login (S1-13) ได้โดยไม่ต้องรอ identity ผลลัพธ์คือ route table ครบ, `/api/v1/health/all` ใช้ได้, `/internal/*` ไม่รั่ว และมี login ปลอมสำหรับ dev

**ห้ามเริ่มจนกว่า [PLAN-004](PLAN-004-service-kit-and-health.md) จะ merge**

## 2. ข้อยกเว้นของกติกา และการตัดสินใจ (KumPong ต้องอ่านก่อนอนุมัติ)

**ข้อยกเว้นของกติกา "คนในทีมเขียนโค้ดแอปเอง":** ใช้กับแผนนี้และไฟล์ในข้อ 5 เท่านั้น ก่อน merge ผู้อนุมัติต้องอ่านส่วนที่ออก internal JWT (`proxy.route.ts`) และส่วนที่ตรวจ cookie (`dev-auth.route.ts`) ให้เข้าใจ และระบุใน PR ว่าใช้ AI ช่วยเขียน ([09](../09-ai-workflow.md))

### 2.1 จุดที่ควรตัดสินใจเอง

สี่ข้อนี้มีผลต่อผู้ใช้หรือความปลอดภัย และเอกสารไม่ได้ตอบไว้ ถ้าไม่เห็นด้วยให้แก้ตารางก่อนเปลี่ยน status

| #   | เรื่อง                                   | คำตอบที่เสนอ                                                             | เหตุผล                                                                                                                                                                                                                           |
| --- | -------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N28 | อายุของ session cookie                  | **8 ชั่วโมง** ทั้ง `exp` ใน JWT และ `Max-Age`                              | ตรงกับ `JWT_EXPIRES_IN=8h` ของ identity ซึ่งมีอยู่แล้ว; `docs/04` §1 ยังไม่ระบุ จึงเพิ่มในแผนนี้                                                                                                                                               |
| N29 | สิทธิ์ของ TECHNICIAN กับรูป                 | route ของ media **ตอบ `403` ให้ TECHNICIAN ไปก่อน**; ADMIN และ STAFF ผ่าน | `docs/04` §2 ให้ gateway ถาม repair ก่อนว่าเป็นงานของช่างคนนั้นไหม แต่ repair ยังไม่มี `/internal/tickets/:id/summary` และ media อยู่ใน Sprint 5 จึงยังไม่มีใครได้รับผลกระทบ ปิดไว้ก่อนปลอดภัยกว่าเปิดแล้วลืม ส่วน ADMIN/STAFF เห็นทุก ticket อยู่แล้วจึงไม่ต้องถาม |
| N30 | timeout ของ proxy                      | repair **10 วินาที**, media **25 วินาที**, ตัวอื่น 3 วินาที                     | repair เรียก service อื่นต่อ กรณีแย่สุด 9.3 วินาที (3 ครั้ง × 3 วินาที + หน่วง) ถ้า gateway ตัดที่ 3 วินาที ลูกค้าที่กดอนุมัติจะเห็น error ทั้งที่ระบบยังทำงานอยู่; media ต้องรับรูป 5 MB และต้องตอบก่อน Next ตัดที่ 30 วินาที                                               |
| N31 | service ตอบ `401` ให้ request ที่ล็อกอินแล้ว | แปลงเป็น `502 UPSTREAM_ERROR`                                           | เกิดจาก `INTERNAL_JWT_SECRET` ไม่ตรงกัน ไม่ใช่ session หมดอายุ ถ้าส่งต่อ 401 เว็บจะพาผู้ใช้ไปหน้า login วนไม่จบ; route ที่ไม่ต้องล็อกอิน (เช่น `/auth/login` รหัสผิด) ส่ง 401 ต่อตามเดิม                                                                   |

### 2.2 จุดอื่นที่ล็อกแล้ว

| #   | เรื่อง                                  | คำตอบที่ใช้                                                                                                                                                                                      |
| --- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N7  | `/health/all`                         | ดูข้อ 3.3                                                                                                                                                                                       |
| N9  | `/attachments/*`                      | เพิ่มใน `docs/04` §2 → media                                                                                                                                                                    |
| N10 | ตัวตนก่อนมี S1-04                        | ตรวจ cookie ตั้งแต่ตอนนี้ ไม่มี/ผิด/หมดอายุ → `401 UNAUTHENTICATED`                                                                                                                                    |
| N11 | S0-09                                 | คงเป็น `should` และเพิ่มบรรทัดใน `docs/05` §5                                                                                                                                                     |
| N32 | ใช้ `createServiceClient` ทำ proxy ไหม | **ไม่ใช้** เพราะรับแค่ GET/POST, ต้องมี schema, อ่าน body ทั้งก้อน และแปลง 400/403 เป็น 502 ให้ใช้ `proxy()` จาก `hono/proxy` ซึ่งอยู่ใน `hono` ที่ติดตั้งแล้ว                                                       |
| N33 | retry ใน proxy                        | **ไม่ retry** เพราะ body เป็น stream อ่านซ้ำไม่ได้ และ `docs/04` §8 กำหนดเป็นค่าสูงสุด ไม่ใช่ข้อบังคับ                                                                                                       |
| N34 | header ที่ส่งต่อ                          | เฉพาะ `Accept`, `Accept-Language`, `Content-Type` แล้วเติม `Authorization` (internal JWT) และ `X-Request-Id` ของ gateway เอง; **ไม่ส่ง `Cookie`, `Authorization` หรือ `X-Request-Id` ของผู้เรียก**    |
| N35 | `API_URL` ตอน build                   | `rewrites()` ใช้ `process.env.API_URL ?? "http://localhost:3001"` เพราะ CI build โดยไม่มีตัวแปรนี้; Next อ่าน rewrites ตอน `next build` แล้วเก็บไว้ จึงต้องตั้ง `API_URL` ใน Vercel **ก่อน build** ไม่ใช่ตอนรัน |

## 3. สัญญาที่ล็อก

### 3.1 Route table

ทุก path อยู่ใต้ `/api/v1` ซึ่งถูกตัดออกก่อนส่งต่อ ลงทะเบียนกับ Hono ตามลำดับนี้ (ตัวแรกที่ตรงชนะ) หนึ่งแถวต่อหนึ่ง route เพื่อให้ access log แสดง pattern ของแต่ละแถว

| ลำดับ | Path                                                                                | Service   | ต้องล็อกอิน | Timeout |
| ---- | ----------------------------------------------------------------------------------- | --------- | :------: | ------- |
| 1    | `/auth/login`                                                                       | identity  |    —     | 3 วินาที  |
| 2    | `/auth/*`, `/users/*`                                                               | identity  |    ✅    | 3 วินาที  |
| 3    | `/customers/*`, `/devices/*`                                                        | customer  |    ✅    | 3 วินาที  |
| 4    | `/tickets/:id/attachments`, `/attachments/*`                                        | media     | ✅ (N29) | 25 วินาที |
| 5    | `/tickets/*`, `/quotations/*`                                                       | repair    |    ✅    | 10 วินาที |
| 6    | `/parts/*`                                                                          | inventory |    ✅    | 3 วินาที  |
| 7    | `/public/tickets/:token/quotation`, `.../quotation/approve`, `.../quotation/reject` | repair    |    —     | 10 วินาที |

- path ที่ไม่อยู่ในตาราง รวม `/internal/*`, `/history` และ `/public/tickets/:token` → `404 NOT_FOUND` **แม้ไม่มี cookie** จึงต้องติดตัวตรวจ session รายแถว ไม่ใช่ครอบทั้ง `/api/v1/*`
- `/tickets/*` ของ Hono ตรงกับ `/tickets` ด้วย (ทดลองแล้ว)
- สร้าง URL ปลายทางจาก `new URL(c.req.url).pathname` และ `search` ที่ยังไม่ถอด encode ห้ามประกอบจาก `c.req.param()`

### 3.2 Internal JWT ที่ gateway ออก

| แถว        | `iss`     | `sub`            | `role`            | `rid`             |
| ---------- | --------- | ---------------- | ----------------- | ----------------- |
| ต้องล็อกอิน   | `gateway` | `sub` จาก cookie | `role` จาก cookie | `c.var.requestId` |
| ไม่ต้องล็อกอิน | `gateway` | `public`         | `PUBLIC`          | `c.var.requestId` |

แถวที่ไม่ต้องล็อกอินใช้ `PUBLIC` เสมอ แม้ request จะมี cookie ของพนักงานติดมา

### 3.3 `GET /api/v1/health/all`

เรียก `/health` ของทั้ง 5 service พร้อมกันด้วย `fetch` ตรง ไม่ต้องล็อกอิน ไม่ retry

```json
{
  "status": "degraded",
  "services": {
    "identity": { "status": "ok", "db": "up" },
    "customer": { "status": "error", "db": "down" },
    "repair": { "status": "ok", "db": "up" },
    "inventory": { "status": "down" },
    "media": { "status": "ok", "db": "up" }
  }
}
```

| สิ่งที่ service ตอบ                                    | รายงานเป็น                          |
| -------------------------------------------------- | ---------------------------------- |
| body ผ่าน `HealthResponseSchema` (ไม่ว่า 200 หรือ 503) | `status` และ `db` ตามที่ service บอก |
| ต่อไม่ได้, timeout หรือ body ผิดรูป                      | `{"status":"down"}`                |

- ทุกตัวเป็น `ok` → `200` และ `status: "ok"`; มีตัวใดไม่ใช่ → `503` และ `status: "degraded"` ห้ามตอบ 500
- timeout ต่อตัว **3 วินาที** เพราะ service ใช้เวลาตรวจ database เองได้ถึง 2 วินาที ถ้า gateway ตัดที่ 2 วินาทีจะรายงานผิดว่า service ล่มแทนที่จะเป็น database ล่ม
- `GET /api/v1/health` (gateway เอง) ได้จาก `healthPaths: ["/health", "/api/v1/health"]` ของ `createApp`

### 3.4 Login ชั่วคราว (`dev-auth.route.ts`)

ไฟล์นี้มีสองส่วน: route ปลอมซึ่งลงทะเบียน**เฉพาะเมื่อ `NODE_ENV` ไม่ใช่ `production`** และ `requireDevSession()` ซึ่งเป็น middleware ตรวจ cookie ที่ใช้ทุก environment บรรทัดแรกของไฟล์เป็น `// TODO(S1-04): delete this file`

| Endpoint (ใต้ `/api/v1`)                     | ผล                                                                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `POST /auth/login` body `{email, password}` | email ตรงกับผู้ใช้ตัวอย่าง → `200` ผู้ใช้ และตั้ง cookie; ไม่ตรง → `401`; body ผิด → `400`; password ต้องไม่ว่างแต่ไม่ตรวจค่า |
| `GET /auth/me`                              | `200` ผู้ใช้ตาม cookie; ไม่มี/ผิด/หมดอายุ → `401`                                                                 |
| `POST /auth/logout`                         | `204` และล้าง cookie แม้ไม่ได้ล็อกอิน                                                                            |

- ผู้ใช้ตัวอย่าง 3 คน ข้อมูลสมมติ: `admin@example.test`, `staff@example.test`, `tech@example.test` (role ตามชื่อ) และ id แบบ `00000000-0000-4000-8000-00000000000N`
- รูปร่างของผู้ใช้ `{id, name, email, role}` เป็นค่าชั่วคราว เพราะ S1-01 ยังไม่ได้ล็อก ประกาศในไฟล์นี้ ห้ามเพิ่มใน contracts
- Cookie `mw_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=28800` ไม่มี `Secure` เพราะ route นี้ไม่มีใน production
- ค่าใน cookie เป็น JWT HS256 เซ็นด้วย `JWT_SECRET` มี `sub`, `role`, `iat`, `exp`; ตอนตรวจ**ต้องบังคับให้มี `exp`** และ `role` ต้องผ่าน `UserRoleSchema` เพราะ `verify` ของ `hono/jwt` ยอมรับ token ที่ไม่มี `exp` (เหมือน N23 ใน PLAN-004)

### 3.5 รูปร่างของโค้ด

```ts
// app.ts (illustration)
export function createGatewayApp(options: {
  env: Env;
  fetch?: typeof fetch; // tests pass a fake upstream
  log?: (line: string) => void;
}): OpenAPIHono<AppEnv>;
export const app = createGatewayApp({ env });
```

- ลำดับใน `createGatewayApp`: `createApp(...)` → `/api/v1/health/all` → route ของ dev-auth (ถ้าไม่ใช่ production) → proxy
- `proxy.route.ts` รับตัวตรวจ session เป็น parameter เพื่อให้ S1-04 เปลี่ยนแค่ `app.ts` โดยไม่แตะ route table

### 3.6 Error ของ proxy

| เหตุการณ์                             | ผู้เรียกได้                                                              |
| ----------------------------------- | -------------------------------------------------------------------- |
| ต่อปลายทางไม่ได้ / timeout             | `503 UPSTREAM_UNAVAILABLE` `{service, reason: "network"\|"timeout"}` |
| ปลายทางตอบ 401 ในแถวที่ต้องล็อกอิน (N31) | `502 UPSTREAM_ERROR` `{service, upstreamStatus: 401}`                |
| อื่นๆ ทั้งหมด รวม 4xx/5xx               | ส่ง status, body และ `Set-Cookie` ต่อตามเดิม                            |

## 4. ขอบเขตและขั้นตอน

**ไม่ทำ:** `session.middleware.ts`, `rate-limit.middleware.ts`, `public.route.ts`, `history.route.ts`, การถาม repair เรื่องสิทธิ์ ticket (N29), OpenAPI/Scalar (S0-08), `apps/web/src`, `packages/*`, service อื่น

อ่านก่อน: [02 §5.1, §6, §8](../02-architecture.md), [04 §1–§2, §7–§8](../04-api-design.md), [guide §7–§12](../sprints/sprint-0-guide.md), `packages/service-kit/src`

- [x] 1. `routes/proxy.route.ts`: route table เป็น data (ข้อ 3.1) และตัวส่งต่อ (ข้อ 3.2, 3.6)
- [x] 2. `routes/health-all.route.ts` (ข้อ 3.3)
- [x] 3. `routes/dev-auth.route.ts` (ข้อ 3.4)
- [x] 4. `app.ts` (ข้อ 3.5) โดย `tests/integration/health.test.ts` เดิมยังผ่าน
- [x] 5. test ตามข้อ 4.1
- [x] 6. `apps/web/next.config.ts`: `rewrites()` ส่ง `/api/:path*` ไป `${API_URL}/api/:path*` (N35) คง `agentRules` และ `experimental.agentUpgrade` ไว้
- [x] 7. แก้ docs ตามข้อ 5
- [x] 8. ตรวจตามข้อ 6 แล้วเขียนรายงาน

### 4.1 Test ที่ต้องเขียน

ใช้ `createGatewayApp` กับ `fetch` ปลอมและ env ปลอม ไม่เปิดพอร์ต

**`proxy.test.ts`**

- ทุกแถวในข้อ 3.1 ไปถูก service, ตัด `/api/v1` ออก และคง method, query, body (รวม `multipart/form-data`)
- `/tickets/1/attachments` ไป media ส่วน `/tickets` และ `/tickets/1` ไป repair
- ได้ 404 และปลายทางไม่ถูกเรียก ทั้งมีและไม่มี cookie: `/internal/parts`, `/tickets/../internal/parts`, `/tickets/%2e%2e/internal/parts`, `//internal/parts`, `/ticketsX`
- `/tickets/..%2finternal%2fparts` ไปถึง repair โดย path ยังเป็น `%2f` ไม่กลายเป็น `/internal/parts`
- ทุกแถวที่ต้องล็อกอิน: ไม่มี cookie, ลายเซ็นผิด, หมดอายุ, ไม่มี `exp`, role ไม่รู้จัก → 401 และปลายทางไม่ถูกเรียก
- internal JWT ที่ปลายทางได้ verify ผ่านและตรงข้อ 3.2 ทั้งสองแบบ; **request ที่ไม่ล็อกอินไม่มีทางได้ role ของพนักงาน** รวมกรณีแถว public ที่มี cookie ของ ADMIN ติดมา
- `Cookie`, `Authorization` และ `X-Request-Id` ที่ผู้เรียกส่งมาไม่ถึงปลายทาง
- TECHNICIAN → 403 ที่แถว media; STAFF ผ่าน (N29)
- ปลายทางตอบ 400, 403, 409 และ 500 → ส่งต่อตามเดิม; 401 → 502 ในแถวที่ต้องล็อกอิน และ 401 ที่ `/auth/login`
- `Set-Cookie` หลายค่าจากปลายทางถูกส่งต่อครบ
- ต่อไม่ได้ → 503 พร้อมชื่อ service และเรียกครั้งเดียวทั้ง GET และ POST; timeout → `reason: "timeout"`
- access log ของ `/public/tickets/<token>/quotation` ไม่มี token จริง

**`health-all.test.ts`:** ปกติทุกตัว → 200; database ของหนึ่งตัวล่ม → 503 โดยตัวนั้นเป็น `error` พร้อม `db: "down"`; ต่อไม่ได้, timeout และ body ผิดรูป → `down`; ตัวอื่นยัง `ok`; ไม่ต้องมี cookie

**`dev-auth.test.ts`:** login → cookie ครบทุก attribute → `/auth/me` ได้ผู้ใช้คนเดิม → logout ล้าง cookie; email ไม่รู้จัก → 401; body ผิด → 400; cookie จาก login ใช้กับแถวของ proxy ได้; `NODE_ENV=production` → `/auth/login` ถูกส่งต่อไป identity และไม่มี cookie จาก gateway

## 5. ไฟล์ที่จะสร้าง / แก้ (ไฟล์นอกตารางนี้ห้ามแตะ)

| ไฟล์                                                     | สร้าง/แก้ | หมายเหตุ                                                                                                                                                     |
| ------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services/gateway/src/app.ts`                           | แก้      | ข้อ 3.5                                                                                                                                                      |
| `services/gateway/src/routes/proxy.route.ts`            | แก้      | เดิมเป็น stub                                                                                                                                                 |
| `services/gateway/src/routes/health-all.route.ts`       | สร้าง    |                                                                                                                                                             |
| `services/gateway/src/routes/dev-auth.route.ts`         | สร้าง    | ลบใน S1-04                                                                                                                                                  |
| `services/gateway/tests/integration/proxy.test.ts`      | สร้าง    |                                                                                                                                                             |
| `services/gateway/tests/integration/health-all.test.ts` | สร้าง    |                                                                                                                                                             |
| `services/gateway/tests/integration/dev-auth.test.ts`   | สร้าง    | ลบใน S1-04                                                                                                                                                  |
| `apps/web/next.config.ts`                               | แก้      | `rewrites()`                                                                                                                                                |
| `docs/02-architecture.md`                               | แก้      | §8: `API_URL` ถูกอ่านตอน build (N35); §9 แถว Health: รูปร่างของ `/health/all`                                                                                   |
| `docs/04-api-design.md`                                 | แก้      | §1: อายุ cookie (N28); §2: `/attachments/*` (N9) และสิทธิ์ TECHNICIAN ชั่วคราว (N29); §7: กติกา 401 ของ gateway (N31); §8: timeout และไม่ retry ใน proxy (N30, N33) |
| `docs/05-team-and-ownership.md`                         | แก้      | §5: login ชั่วคราว (N11)                                                                                                                                      |
| `docs/08-cicd-and-git-workflow.md`                      | แก้      | หัวข้อ CD ข้อ 5 (Web): ตั้ง `API_URL` ใน Vercel ก่อน build (N35)                                                                                                  |
| `docs/11-onboarding.md`                                 | แก้      | วิธี login ใน dev ด้วยผู้ใช้ตัวอย่าง                                                                                                                                |
| `docs/sprints/sprint-0-guide.md`                        | แก้      | §7, §8, §10 ให้ตรงกับแผนนี้; §13 ทำเครื่องหมาย N7, N9, N10, N11 และเพิ่ม N28–N35                                                                                    |
| `docs/sprints/sprint-0-1-issues.md`                     | แก้      | S1-04: ลบ `dev-auth.route.ts` กับ test และย้ายการตรวจ cookie ไป `session.middleware.ts`                                                                       |

## 6. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm lint`, `pnpm build`, `pnpm typecheck`, `pnpm test` ผ่านทั้งหมด
- [x] test ในข้อ 4.1 ครบ
- [x] `git status` มีแต่ไฟล์ในข้อ 5 กับไฟล์แผนนี้ และไม่มี secret จริงในโค้ดหรือ test

**ตรวจรับ M0 บนเครื่อง** (ใช้ `.env` ที่มีอยู่ ถ้าไม่มีให้รายงาน **ห้ามรัน `pnpm setup:env`**) เปิด `pnpm db:up` และ `pnpm dev` ถ้าพอร์ตถูกใช้โดย `pnpm dev` ของ KumPong อยู่แล้วให้ใช้ตัวนั้น

- [x] `curl.exe -i http://localhost:3001/api/v1/health/all` ได้ 200 ครบ 5 service
- [x] `curl.exe -i http://localhost:3000/api/v1/health/all` ได้ผลเหมือนพอร์ต 3001
- [x] `curl.exe -i http://localhost:3001/api/v1/internal/parts` ได้ 404
- [x] `docker compose stop postgres` แล้ว `/health/all` ได้ 503 ทุกตัวเป็น `error` พร้อม `db: "down"`; เปิดกลับแล้วได้ 200 เอง
- [x] service หนึ่งตัวล่ม: เปิด gateway อีกตัวที่พอร์ตอื่น โดยตั้ง `PORT` และชี้ `INVENTORY_SERVICE_URL` ไปพอร์ตที่ไม่มีใครฟัง ได้ 503 ที่ระบุ inventory **ห้ามปิด process ที่ไม่ได้เปิดเอง**
- [x] login ผ่านพอร์ต 3000 ในเบราว์เซอร์แล้วมี cookie `mw_session` ของ `localhost` และ `/api/v1/auth/me` ตอบผู้ใช้ตัวอย่าง

ข้อไหนตรวจไม่ได้ให้รายงานตรงๆ ห้ามเขียนว่าผ่าน

## 7. ข้อห้าม

- ห้ามแก้ไฟล์นอกตารางข้อ 5 โดยเฉพาะ `packages/*`, `apps/web/src/**`, `session.middleware.ts`, `rate-limit.middleware.ts`, `.github/workflows/*`, `docker*`, `TODO.local.md`, `.env*` ถ้า service-kit ขาดความสามารถให้หยุดและรายงาน
- ห้ามเพิ่ม dependency
- ห้าม log หรือใส่ cookie, token, email หรือ URL เต็มของปลายทางใน response
- ห้าม commit/push และห้ามรัน `gh` ที่เขียนข้อมูล

## 8. ความเสี่ยง / คำถามค้าง

**ทดลองแล้วตอนปรับแผน** (กับ service-kit จาก PLAN-004): ลำดับ route, การตัด prefix, path ที่มี `..`, `%2e%2e` และ `%2f`, การส่ง `multipart/form-data` และ `Set-Cookie` หลายค่าผ่าน `hono/proxy`, access log แสดง pattern ไม่ใช่ token

**ยังไม่ได้ทดลอง**

- timeout ที่เกิดขณะกำลัง stream body กลับไปหาผู้เรียก: ส่ง header ไปแล้วจึงเปลี่ยนเป็น 503 ไม่ได้ connection จะขาดกลางทาง ยอมรับได้
- `Set-Cookie` ผ่าน Next rewrite ถึงเบราว์เซอร์จริง (ข้อ 6 เป็นตัวพิสูจน์)

**ความเสี่ยงที่ตั้งใจยอมรับ**

- ใน dev ใครก็ตามใน LAN เดียวกันเข้าพอร์ต 3001 แล้ว login เป็น ADMIN ได้ เพราะไม่ตรวจ password ห้ามใส่ข้อมูลลูกค้าจริงใน dev
- `docker compose --profile full` ใช้ `NODE_ENV=production` จึง login ไม่ได้จนกว่า S1-03 และ S1-04 จะเสร็จ
- gateway ไม่จำกัดขนาด body ให้ media ตรวจ ≤ 5 MB เอง

**คำถามที่ไม่ต้องตอบก่อนเริ่ม**

- Rate limit ของ `/auth/login` และ `/public/*` ([04 §8](../04-api-design.md)) ยังไม่อยู่ใน sprint ใด ต้องมีก่อน deploy จริง
- `PATCH /attachments/:id` ไม่มี ticket id ใน path gateway จึงถาม repair ไม่ได้ว่าเป็นงานของช่างคนไหน ต้องตัดสินใจก่อนเปิดให้ TECHNICIAN ใช้ (ใส่ใน Issue ของ media ตอนเปิด Sprint 5 เพราะตอนนี้ยังไม่มี Issue นั้น)

---

## รายงานผล

**2026-12-15 · claude-opus-5-5** — ทำครบทุกข้อบน branch `feat/gateway-proxy` ยังไม่ได้ commit (KumPong สั่งให้เริ่มในแชต ถือเป็นการอนุมัติ N28–N31)

**ผลตรวจ**

- `pnpm install --frozen-lockfile`, `lint`, `build`, `typecheck` ผ่าน; `pnpm test` ผ่าน 243 test (gateway 75)
- `/health/all` ได้ 200 ครบ 5 service ทั้งพอร์ต 3001 และ 3000; `/internal/parts` ได้ 404 ทั้งสองพอร์ต
- ผ่านพอร์ต 3000: ไม่มี cookie → 401; login แล้ว request ไปถึงทั้ง 5 service (ได้ 404 เพราะยังไม่มี route ไม่ใช่ 502 แปลว่า internal JWT ใช้ได้); ส่งไฟล์ 4 MB ผ่าน
- ในเบราว์เซอร์จริง: login → `/auth/me` ได้ผู้ใช้เดิม → logout → 401 และ JavaScript อ่าน cookie ไม่ได้
- inventory ติดต่อไม่ได้ → 503 ระบุ inventory ตัวเดียว
- database ล่ม → 503 ทุกตัวเป็น `error` พร้อม `db: "down"` แล้วกลับมาเป็น 200 เองโดยไม่มี process ตาย

**ต่างจากแผน**

- **ไม่ได้รัน `docker compose stop postgres`** เพราะ `pnpm dev` ของ KumPong ใช้ database นั้นอยู่ จึงเปิด service อีกชุดที่พอร์ต 3909–3915 ต่อ database ผ่าน TCP relay แล้วตัด relay แทน ปิดทั้งหมดแล้ว
- เพิ่มการกัน prefix ที่ encode ไว้ เช่น `/api/%76%31/tickets`: Hono ถอด encode ก่อนเทียบ route จึงตรงกับ `/api/v1` ถ้าตัด prefix ตามความยาวจะได้ URL ปลายทางเพี้ยน ตอนนี้ตอบ 404 (หรือ 401 ถ้าไม่มี cookie) และไม่เรียกปลายทาง มี test แล้ว
- `docs/11` §4: แทนแถว "ตอนนี้ service ยังเป็นไฟล์เปล่า" ซึ่งไม่จริงแล้ว

**ยังไม่ได้ตรวจ:** CI บน GitHub, การตั้ง `API_URL` บน Vercel และ timeout 10/25 วินาทีด้วยเวลาจริง (test ตรวจว่าใช้ค่าถูก แต่จำลองการหมดเวลา)

**ก่อน merge** ผู้อนุมัติอ่าน `proxy.route.ts` และ `dev-auth.route.ts` ตามข้อ 2
