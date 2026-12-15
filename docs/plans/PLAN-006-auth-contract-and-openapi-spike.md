---

id: PLAN-006
title: S1-01 contract auth/users และ S0-08 OpenAPI ต่อ service + Spike ของ ADR-0002
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0002, ADR-0008]
depends_on: [PLAN-004, PLAN-005]
---

# PLAN-006 · Contract ของ auth และ Spike OpenAPI/Hono RPC

## 1. เป้าหมาย

ปิดสองงานของ KumPong ที่ **ทำให้คนอื่นเริ่มต่อไม่ได้** จนกว่าจะเสร็จ:

- **S1-01** — P'North ต้องรู้รูปร่างข้อมูล auth/users ก่อนทำหน้า login (S1-13)
- **S0-08** — ผลของ Spike ใน ADR-0002 เป็นตัวกำหนดว่า API client ของ web (S1-12) ต้องสร้างแบบไหน และทุก service ต้องมี `/docs` ให้ Bon และ P'North เปิดดู route ของตัวเอง

ผลลัพธ์: `schemas/auth.ts` ครบ, `/openapi.json` และ `/docs` (Scalar) ทำงานทุก service, ADR-0002 บันทึกผล Spike พร้อมหลักฐานและบอกชัดว่า S1-12 ต้องใช้วิธีไหน

## 2. การตัดสินใจและข้อยกเว้น (KumPong ต้องอ่านก่อนอนุมัติ)

**ข้อยกเว้นของกติกา "KumPong เขียนโค้ดเอง":** ใช้เฉพาะไฟล์ตามข้อ 6 (เหมือน PLAN-003 ถึง 005) ผู้อนุมัติอ่าน `git diff` ก่อน merge และใส่ในคำอธิบาย PR ว่าเขียนด้วยความช่วยเหลือของ AI (`docs/09`)

**ข้อเสนอที่ใช้ (เปลี่ยนได้ก่อนอนุมัติ)**

| เรื่อง                                         | ข้อเสนอ                                                                                                                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| login ผิด                                     | ตอบ `401 UNAUTHENTICATED` ข้อความเดียวกันทุกกรณี **ห้ามบอกว่า email หรือรหัสผ่านผิด** (S1-13 กำหนดฝั่ง UI; ฝั่ง API ต้องไม่รั่วด้วย)                                                                      |
| `/docs` และ `/openapi.json` กับ internal auth | ยกเว้นการตรวจ internal JWT เหมือน `/health` เพราะเป็นเอกสารของ dev และ gateway ไม่ route สองเส้นนี้ (04 บทนำ) ใน `NODE_ENV=production` ให้ปิดทั้งคู่ (404) เพื่อไม่เปิดโครงสร้าง API                    |
| route ตัวอย่างใน `/docs`                       | ใช้ `GET /health` ที่ service-kit ประกาศด้วย `createRoute` ให้ทุก service เห็นใน `/docs` โดยไม่ต้องรอ route จริง ถ้า `/health` เป็น route แบบนี้อยู่แล้วให้ใช้ต่อ                                         |
| Spike                                        | ตัดสินจากหลักฐานที่รันจริง ไม่ใช่ความเห็น (ดูข้อ 4.6)                                                                                                                                             |
| ความยาวรหัสผ่าน                                | สร้าง user และ reset password: 8–128 ตัวอักษร; **login ตรวจแค่ไม่ว่าง** เพราะถ้าบังคับขั้นต่ำ รหัสสั้นจะได้ 400 แทน 401 และไม่ตรงกับ login ชั่วคราวใน `docs/11` §4                                        |
| email ซ้ำ                                     | เพิ่ม error code `EMAIL_EXISTS` (409) ใน contracts ใช้กับ `POST /users` (`PATCH` แก้ email ไม่ได้ตาม 04 §3) **ไม่แก้** `service-client.ts` เพราะไม่มี service ใดเรียก `/users` ผ่าน service-client |
| response ของ auth                            | ตาม login ชั่วคราวของ S0-09: `/auth/login` และ `/auth/me` ตอบ 200 เป็น `{id, name, email, role}` ตรงๆ ไม่ห่อ; `/auth/logout` ตอบ 204 ไม่มี body                                              |
| response ของ `/users`                        | user หนึ่งคนเป็น `{id, name, email, role, isActive, createdAt, updatedAt}`; list แบ่งหน้าตาม 04 §8                                                                                         |
| เกณฑ์ route ตัวอย่างของ S0-08                   | `/docs` แสดง `/health` ส่วนการพิสูจน์ว่า schema จาก `@mendwell/contracts` ใช้สร้างเอกสารได้ ทำด้วย router ตัวอย่างใน test แล้วแก้เกณฑ์ใน Issue S0-08 และ guide §9 ให้ตรงกัน                           |

## 3. ขอบเขต

**ทำ**

- `packages/contracts/src/schemas/auth.ts` + export ใน `index.ts` + test
- error code `EMAIL_EXISTS` (409) ใน `error-codes.ts` + test ที่ล็อกรายการ code ไว้ + ตาราง code ใน 04 §7 และ guide
- `docs/04-api-design.md`: กติการหัสผ่าน, รูปร่าง response ของ identity, `EMAIL_EXISTS` และการปิด `/docs` กับ `/openapi.json` ใน production
- `packages/service-kit`: `/openapi.json` (OpenAPI 3.1 ด้วย `doc31`) และ `/docs` (Scalar) ใน `createApp()` + test + dependency ของ Scalar (**ตัวเดียว** ตาม guide §9)
- ผล Spike ลง `docs/adr/0002-api-contract.md` (เปลี่ยนสถานะ), ตารางสถานะใน `docs/adr/README.md`, `docs/02` §8 (ถ้าวิธี client เปลี่ยน), guide §13 และ Issue S1-12 ใน `docs/sprints/sprint-0-1-issues.md` ให้ตรงกับผล

**ไม่ทำ:** endpoint จริงของ identity (S1-02/S1-03), gateway session (S1-04), API client ของ web (S1-12 ของ P'North), schema ของ customer/part/media/ticket/quotation/public, `modules/` ทุก service, `ci.yml`

## 4. ขั้นตอน (checklist)

อ่านก่อน: `docs/04` §1 §3 (หัวข้อ identity) §7 §8, `docs/03` (ตาราง users ของ identity DB), `docs/01` FR-01 และข้อกำหนดเรื่อง auth, ADR-0002, ADR-0008, guide §9 §12 §13, `packages/contracts/src/{enums,schemas/internal}.ts` (ใช้ `UserRole` และรูปแบบ schema ที่มีอยู่ ห้ามประกาศซ้ำ), `packages/service-kit/src/app-factory.ts`

**ส่วน A · S1-01**

- [x] 1. `schemas/auth.ts`: request/response ของ `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` และทุก endpoint ของ `/users` ตามที่ `docs/04` §3 (identity) ระบุ และ type ที่ infer จาก schema ข้อกำหนด: response ของ user **ไม่มี** `password_hash` หรือฟิลด์ที่เกี่ยวกับรหัสผ่านใดๆ; ชื่อฟิลด์เป็น `camelCase`; วันเวลา ISO-8601 UTC; role ใช้ `UserRoleSchema` ที่มีอยู่; body ของ login และสร้าง user ตรวจรูปแบบ email; รหัสผ่านและรูปร่าง response เป็นไปตามข้อ 2; cookie เป็น header ไม่ใช่ส่วนของ schema ให้คอมเมนต์ว่า cookie ตั้งโดย gateway/identity ตาม 04 §1 (`Max-Age` 8 ชั่วโมง)
- [x] 2. ถ้า `docs/04` §3 ไม่ระบุ field หรือ pagination ที่จำเป็น ให้ใช้ข้อตกลงใน 04 §8 และรายงานในรายงานผล ห้ามเดาเกินจำเป็น
- [x] 3. เพิ่ม `EMAIL_EXISTS` ใน `error-codes.ts` และใน `tests/internal.test.ts` (มี test ที่ล็อกรายการ code กับ status), re-export ใน `index.ts` และ test ใน `packages/contracts/tests/auth.test.ts`: ข้อมูลถูกต้องผ่าน, email ผิดรูปแบบไม่ผ่าน, รหัสผ่าน 7 และ 129 ตัวไม่ผ่านตอนสร้าง user และ reset, login รับรหัสสั้นแต่ไม่รับค่าว่าง, role นอกรายการไม่ผ่าน, **ตรวจว่า schema ของ user response ปฏิเสธหรือตัดฟิลด์ `passwordHash`/`password_hash` ที่แนบมา** (ตามที่ Zod object ถูกตั้งไว้ว่าจะ strip หรือ strict ให้ใช้แบบเดียวกับ `internal.ts`)

**ส่วน B · S0-08**

- [x] 4. `app-factory.ts`: เพิ่ม `GET /openapi.json` (OpenAPI 3.1, `info.title` เป็นชื่อ service) และ `GET /docs` (Scalar) ตามข้อ 2; ปิดทั้งคู่เมื่อ `NODE_ENV=production`; `/health` ปรากฏใน `/openapi.json` ด้วย schema จาก contracts (ถ้ายังไม่มี schema ของ health ใน contracts ให้ประกาศใน service-kit ไม่ใช่ contracts เพราะ S0-02 ปิดแล้ว)
- [x] 5. test ใน `packages/service-kit/tests/`: `/openapi.json` ตอบ 200 และมี path `/health`, เป็นเวอร์ชัน 3.1, `/docs` ตอบ 200 เมื่อ dev, ทั้งสองตอบ 404 เมื่อ production, route ที่เจ้าของ service เพิ่มภายหลังปรากฏใน `/openapi.json` (ใช้ router ตัวอย่างเหมือน `recipe.test.ts` โดย response ใช้ schema จาก `@mendwell/contracts` และตรวจว่า field ของ schema นั้นอยู่ในเอกสาร)
- [x] 6. **Spike:** ตอบคำถามเดียวใน ADR-0002 — Hono RPC (`hc`) ใช้กับ route ของ `@hono/zod-openapi` เมื่อมีหลาย app ได้ไหม **โดยที่ web ไม่ import type จาก service ใด** ทำในโฟลเดอร์ชั่วคราวนอก repo หรือไฟล์ที่ลบทิ้งก่อนจบ (ห้ามค้างใน repo) ตรวจให้ครบ 3 ข้อ แล้วบันทึกหลักฐานเป็นผลคำสั่งและข้อความ error จริง:
  1. `hc<AppType>` ต้องการ `AppType` จาก app ฝั่ง server หรือไม่ และถ้าใช้ได้ มีทางส่ง type ผ่าน `@mendwell/contracts` ได้โดยไม่ผูกกับโค้ด service หรือไม่
  2. กับ 2 app ที่ประกอบด้วย `createApp()` แต่ละตัว type ของ route ที่ได้ถูกต้องหรือไม่
  3. คำตัดสินเทียบข้อจำกัดของ ADR-0002: ถ้าต้อง import type จาก service ให้ถือว่า **ไม่ผ่าน**
- [x] 7. อัปเดต `docs/adr/0002-api-contract.md`: ผล Spike, หลักฐานสั้นๆ, สถานะ (Accepted ยืนยันแล้ว หรือเปลี่ยนตาม fallback ใน ADR) และ **คำสั่งชัดเจนสำหรับ S1-12**: ใช้ client แบบไหน, อยู่ที่ไหน (`apps/web/src/lib/` หรือใน `contracts`), วิธี parse response ด้วย Zod, วิธีแปลง error envelope ให้ P'North ทำตามได้โดยไม่ต้องถาม ถ้าผลคือ fallback "สร้าง client เองจาก Zod schema ใน contracts" ให้เขียนรูปร่างของ client (signature, ไม่ใช่การ implement ทั้งหมด)
- [x] 8. แก้ docs ที่ได้รับผล (02 §8, 04 ตามข้อ 3, S0-08 และ S1-12 ใน issues, guide §9 และ §13, ตาราง error code ใน guide, `docs/adr/README.md`) แล้วรัน `pnpm install`, `pnpm format`, `pnpm lint`, `pnpm build:packages`, `pnpm typecheck`, `pnpm test` ให้ผ่านทั้งหมด และเปิด `pnpm dev` ตรวจ `http://localhost:3103/docs` และ `http://localhost:3103/openapi.json` จริง

## 5. กติกาที่ล็อกแล้ว

- Zod ใน `packages/contracts` เป็นแหล่งความจริงเดียว web พึ่ง contracts ไม่พึ่ง service ใด (ADR-0002)
- ห้ามมีฟิลด์ที่เกี่ยวกับรหัสผ่านใน response ใดๆ
- ห้ามรั่วว่า email หรือรหัสผ่านฝั่งใดผิด
- ถ้าผล Spike ขัดกับ ADR ให้ **รายงานและเสนอทางเลือก ห้ามเขียนผลให้ดูผ่าน**

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                                                                              | สร้าง/แก้ | หมายเหตุ                        |
| ------------------------------------------------------------------------------------------------ | ------- | ------------------------------ |
| `packages/contracts/src/schemas/auth.ts`, `src/index.ts`                                         | แก้      | S1-01                          |
| `packages/contracts/tests/auth.test.ts`                                                          | สร้าง    |                                |
| `packages/contracts/src/error-codes.ts`, `packages/contracts/tests/internal.test.ts`             | แก้      | `EMAIL_EXISTS` เท่านั้น           |
| `packages/service-kit/src/app-factory.ts`                                                        | แก้      | `/openapi.json`, `/docs`       |
| `packages/service-kit/tests/openapi.test.ts`                                                     | สร้าง    |                                |
| `packages/service-kit/package.json`, `pnpm-lock.yaml`                                            | แก้      | dependency ของ Scalar (ตัวเดียว) |
| `docs/adr/0002-api-contract.md`                                                                  | แก้      | ผล Spike + คำสั่งของ S1-12       |
| `docs/adr/README.md`                                                                             | แก้      | สถานะของ ADR-0002              |
| `docs/04-api-design.md`                                                                          | แก้      | ตามข้อ 3                        |
| `docs/02-architecture.md`, `docs/sprints/sprint-0-guide.md`, `docs/sprints/sprint-0-1-issues.md` | แก้      | ให้ตรงกับผล                      |

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm build:packages`, `pnpm typecheck`, `pnpm lint`, `pnpm test` ผ่านทั้งหมด
- [x] เปิด `http://localhost:3103/docs` เห็น `/health` ใน Scalar และ `/openapi.json` ตรวจได้ว่าเป็น 3.1 (หรือรายงานตรงๆ ว่ารันไม่ได้เพราะอะไร)
- [x] `schemas/auth.ts` ครอบคลุม `/auth/login`, `/auth/logout`, `/auth/me` และ `/users` ครบตาม 04 §3 และ test ยืนยันว่า response ของ user ไม่มี password hash
- [x] test ยืนยันว่า schema จาก `@mendwell/contracts` แสดงใน `/openapi.json` และเกณฑ์ใน Issue S0-08 กับ guide §9 ตรงกับข้อ 2
- [x] ADR-0002 มีผล Spike พร้อมหลักฐาน และ S1-12 มีวิธีทำที่ P'North ทำตามได้
- [x] ไม่มีไฟล์ของ Spike ค้างใน repo; `git status` มีแต่ไฟล์ในตารางข้อ 6 กับไฟล์แผนนี้ ไม่มี `TODO.local.md`

## 8. ข้อห้าม

- ห้ามแก้ `modules/` ของทุก service, `apps/web/src`, schema อื่นใน `schemas/` นอกจาก `auth.ts`, `ci.yml` และ workflow อื่น, `.env*`, `TODO.local.md`
- ห้ามเพิ่ม dependency นอกจาก Scalar ตัวเดียว (ห้ามเพิ่ม `openapi-typescript` หรือไลบรารี client ลงใน repo ในแผนนี้ แม้ผล Spike จะแนะนำ — ให้บันทึกเป็นข้อเสนอสำหรับ S1-12)
- ห้ามรัน `gh` ที่เขียนข้อมูล, ห้าม commit/push

## 9. ความเสี่ยง / คำถามค้าง

- Scalar ใช้ `@scalar/hono-api-reference` (ตรวจ 2026-12-15: 0.12.31 ต้องการ Hono `^4.12.5 || ^5.0.0` และ Node >=22; repo มี Hono 4.13.27 และ `@hono/zod-openapi` 1.6.4) แต่วิธีต่อกับ `createApp()` ยังไม่ได้ลอง Executor ต้องดูจากเอกสารและ type จริง ถ้าไม่ชัดให้หยุดและถาม
- ผล Spike น่าจะออกมาว่า `hc` ต้อง import type จาก service ซึ่งขัดข้อจำกัดของ ADR นี่เป็นความคาดการณ์ของผู้วางแผน **ไม่ใช่ข้อเท็จจริง** ให้ตัดสินจากการทดลอง
- ถ้าเอกสาร 04 §3 ของ identity ไม่ครบพอเขียน schema ให้บันทึกเป็นข้อสังเกตใหม่ต่อจากเลขสุดท้ายใน §13 แทนการเดา

---

## รายงานผล

ทำโดย claude-opus-5-5 เมื่อ 2026-12-15 บน branch `feat/auth-contract-openapi` (แตกจาก `main`) ยังไม่ commit KumPong อนุมัติโดยสั่งให้ลงมือในแชต แล้ว Executor เป็นผู้เปลี่ยน `status` ให้

### สิ่งที่ทำ

- **S1-01:** `schemas/auth.ts` ครบทุก endpoint, `EMAIL_EXISTS` (409), test ใหม่ 36 ข้อ
- **S0-08:** `/openapi.json` (3.1.0) และ `/docs` (Scalar) ใน `createApp()`, `/health` เปลี่ยนเป็น `createRoute`, test ใหม่ 6 ข้อ
- **Spike:** ผลและหลักฐานอยู่ใน [ADR-0002](../adr/0002-api-contract.md) โค้ดทดลองอยู่นอก repo และลบแล้ว
- **เอกสาร:** 02 §5.1 และ §8, 04 บทนำ §3 §7, ADR-0002 และ README ของ ADR, Issue S0-08 และ S1-12, guide §9 §13 และตาราง error code

### ผลตรวจ

| คำสั่ง                                                            | ผล                                                                          |
| --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `pnpm install`, `format`, `lint`, `build:packages`, `typecheck` | ผ่าน                                                                         |
| `pnpm test`                                                     | ผ่าน 286 ข้อ (contracts 84, service-kit 117, gateway 75, อีก 5 service ตัวละ 2) |
| `/docs` และ `/openapi.json` ของทั้ง 6 service ใน dev              | 200, 3.1.0 และเปิด `localhost:3103/docs` ในเบราว์เซอร์เห็น `/health`            |
| build ของ repair ที่รันด้วย `NODE_ENV=production`                   | `/health` 200, `/docs` และ `/openapi.json` 404                              |

ตรวจ dev กับ `pnpm dev` ที่เปิดอยู่ในเครื่องแล้ว ไม่ได้เปิดชุดใหม่

### ผล Spike ต่างจากที่แผนคาด

แผนคาดว่า `hc` ต้อง import type จาก service ผลจริงคือ **มีวิธีเลี่ยงได้**: ประกาศ route และ app จำลองใน contracts แล้วส่งออกเฉพาะ type แต่เสนอไม่ใช้ เพราะ contracts กับ web ต้องพึ่ง `hono` เพิ่ม และยังต้องเขียนส่วนตรวจ response กับแปลง error เอง ADR เขียนตามข้อเสนอนี้ **KumPong ต้องยืนยันก่อน merge** เพราะเป็นตัวกำหนดงาน S1-12

### สิ่งที่ตัดสินใจเพิ่มระหว่างทำ

- `pageSize` ของ `/users` ไม่เกิน 100 (04 §8 ไม่ได้ระบุเพดาน)
- email แปลงเป็นตัวพิมพ์เล็กใน schema ตาม 03 §3
- ใน production ต้องลงทะเบียนสองเส้นให้ตอบ 404 เอง ไม่เช่นนั้น `internalAuth` จะตอบ 401
- ปิด telemetry, Ask AI และ developer tools (Share, Deploy) ของ Scalar

### ข้อสังเกต

- `/docs` โหลด script ของ Scalar จาก `cdn.jsdelivr.net` จึงต้องมีอินเทอร์เน็ต; `/openapi.json` ไม่ต้อง
- คอมเมนต์ "Every path except /health" ใน `services/{identity,customer,repair,inventory,media}/src/app.ts` ไม่ครบแล้ว (มี `/docs` และ `/openapi.json` ด้วย) ไม่ได้แก้เพราะอยู่นอกข้อ 6
