# Issue ของ Sprint 0–1 (พร้อม copy ลง GitHub)

ร่างจาก [06 · Roadmap](../06-roadmap.md) และ [05 · ทีมและการแบ่งงาน](../05-team-and-ownership.md) — ถ้าสองไฟล์นั้นเปลี่ยน ให้ถือเอกสารต้นทางเป็นหลัก

## วิธีใช้

> เปิดครบแล้ว 15 ธันวาคม 2026: S0-10 ถึง S0-13 คือ #15–#18 และ S1-02 ถึง S1-13 คือ #19–#30 งานถัดจากนี้อยู่ใน [Issue ของ Sprint 2–6](sprint-2-6-issues.md) ขั้นตอนด้านล่างเก็บไว้ใช้ตอนเปิด Issue เพิ่ม

1. สร้าง Label และ Milestone ก่อนด้วย [`scripts/gh-bootstrap.sh`](../../scripts/gh-bootstrap.sh)
2. เปิด Issue เฉพาะงานที่ยังไม่มี ✅ ตามลำดับในไฟล์นี้: หัวข้อ = ชื่อ Issue, ส่วนที่เหลือ = เนื้อหา แล้วตั้ง label, assignee และ milestone (`Sprint 0` / `Sprint 1`)
3. รหัสแบบ `S0-01` ใช้อ้างกันในเอกสารเท่านั้น ไม่ใช่เลข Issue ([วิธีอ่านรหัส](../00-overview.md#7-วิธีอ่านรหัสในเอกสาร)) — ตอนเปิด Issue บน GitHub ให้แทน "ขึ้นกับ" ด้วยหมายเลข Issue ของ GitHub และติด `blocked` ถ้างานที่รออยู่ยังไม่เสร็จ
4. ลิงก์แบบ `../` ใช้ไม่ได้ใน Issue ให้ใส่ลิงก์เต็มของไฟล์บน GitHub แทน

ลงมือ S0-02 ถึง S0-09 ตาม [คู่มือลงมือ Sprint 0](sprint-0-guide.md) — ลำดับไฟล์ สัญญาของฟังก์ชัน test และจุดที่ต้องตัดสินใจก่อนเขียน

ทุก Issue ต้องผ่าน Definition of Done ใน [05 §6](../05-team-and-ownership.md) ด้วย (ไม่เขียนซ้ำในแต่ละข้อ)

## ภาพรวม

| รหัส   | งาน                               | Owner   | Priority | ขึ้นกับ                      |
| ----- | --------------------------------- | ------- | -------- | ------------------------- |
| S0-01 | ตั้ง Org/Repo/ruleset               | KumPong | must     | — (✅ เสร็จแล้ว)            |
| S0-02 | **ล็อกสัญญา internal API**          | KumPong | must     | — (✅ เสร็จแล้ว)            |
| S0-03 | service-kit: app factory          | KumPong | must     | — (✅ เสร็จแล้ว)            |
| S0-04 | service-kit: internal auth/client | KumPong | must     | S0-03 (✅ เสร็จแล้ว)        |
| S0-05 | `/health` ทุก service              | KumPong | must     | S0-03 (✅ เสร็จแล้ว)        |
| S0-06 | gateway route table               | KumPong | must     | S0-04, S0-05 (✅ เสร็จแล้ว) |
| S0-07 | Next rewrite                      | KumPong | must     | S0-06 (✅ เสร็จแล้ว)        |
| S0-08 | Spike OpenAPI ต่อ service          | KumPong | should   | S0-03 (✅ เสร็จแล้ว)        |
| S0-09 | Login ชั่วคราวสำหรับ dev             | KumPong | should   | S0-06 (✅ เสร็จแล้ว)        |
| S0-10 | ตั้งเครื่อง + อ่านสัญญา (Bon)           | qonnow  | must     | —                         |
| S0-11 | ตั้งเครื่อง + อ่านสัญญา (พี่นอร์ท)         | SaBo4K  | must     | —                         |
| S0-12 | เลือก UI kit                       | SaBo4K  | must     | S0-11                     |
| S0-13 | ตรวจรับ M0                         | KumPong | must     | S0-07, S0-10, S0-11       |
| S1-01 | Contract: auth/users              | KumPong | must     | S0-02 (✅ เสร็จแล้ว)        |
| S1-02 | identity: users                   | KumPong | must     | S1-01, S0-05              |
| S1-03 | identity: login/logout/me         | KumPong | must     | S1-02                     |
| S1-04 | gateway: session + internal JWT   | KumPong | must     | S0-06, S1-03              |
| S1-05 | repair: database schema           | KumPong | must     | S0-05                     |
| S1-06 | Contract: customer/device         | qonnow  | must     | S0-02                     |
| S1-07 | customer: `/internal/devices/:id` | qonnow  | must     | S0-02, S0-04, S0-05       |
| S1-08 | customer: CRUD                    | qonnow  | must     | S1-06, S1-07              |
| S1-09 | customer: `/internal/search`      | qonnow  | must     | S1-07                     |
| S1-10 | web: หน้าลูกค้า/อุปกรณ์                | qonnow  | must     | S1-08, S1-11, S1-12       |
| S1-11 | web: layout/theme                 | SaBo4K  | must     | S0-12                     |
| S1-12 | web: API client                   | SaBo4K  | must     | S0-07                     |
| S1-13 | web: login + route guard          | SaBo4K  | must     | S1-01, S1-11, S1-12       |

> S0-02 ถึง S0-09 และ S1-01 merge แล้ว (PR #11–#14) ใครทำอะไรต่อ เรียงตามลำดับ อยู่ที่ [งานถัดไปของแต่ละคน](next-tasks.md)

---

## Sprint 0 · Walking Skeleton

### S0-01 · `chore(repo): set up organization, repository and ruleset`

✅ **เสร็จแล้ว** — เก็บไว้ให้ครบตาม roadmap ไม่ต้องเปิด Issue ใหม่ (หรือเปิดแล้วปิดทันทีถ้าอยากให้มีบน board)

- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** —

ค่าที่ตั้งจริงอยู่ใน [10 §6](../10-github-org-setup.md)

### S0-02 · `feat(contracts): lock internal api contract`

✅ **เสร็จแล้ว** (PR #11) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:infra` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** —

ล็อกสัญญา internal API ใน `packages/contracts` ให้ครบทุก endpoint ใน [04 §4](../04-api-design.md) ก่อนเพื่อนเริ่มเขียน service เพราะ repair และ gateway ต้อง mock จาก schema ชุดนี้ งานนี้มีเฉพาะ schema และ type ไม่มี logic ของ endpoint

**Acceptance**

- [ ] `schemas/internal.ts` มี Zod schema ของ request และ response ครบทุก endpoint ในตาราง 04 §4
- [ ] มี enum ที่ใช้ร่วมกันตาม [03 §2](../03-database.md) และ error code + envelope ตาม [04 §7](../04-api-design.md)
- [ ] เงินเป็น string ทศนิยม 2 ตำแหน่ง และวันเวลาเป็น ISO-8601 UTC ตาม [04 §8](../04-api-design.md)
- [ ] export จาก `@mendwell/contracts` และ `pnpm typecheck` ผ่านทุก service
- [ ] Bon (customer, inventory) และพี่นอร์ท (media) อ่านส่วนของตัวเองแล้ว — ย้ายไปตรวจใน S0-10 และ S0-11
- [ ] ถ้า schema ต่างจาก 04 §4 ให้แก้เอกสารใน PR เดียวกัน

### S0-03 · `feat(service-kit): add app factory with health and error envelope`

✅ **เสร็จแล้ว** (PR #12) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:infra` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** —

โครงกลางที่ทุก service ใช้: สร้าง Hono app พร้อม request-id, logger, error handler และ `/health` รวมถึง helper สำหรับ env และ database

**Acceptance**

- [ ] `createApp()` ให้ `GET /health` ตอบ `{status, db}` ตาม [02 §9](../02-architecture.md)
- [ ] ทุก response มี `X-Request-Id` (ใช้ค่าเดิมถ้าผู้เรียกส่งมา)
- [ ] error ทุกชนิดออกมาเป็น envelope ตาม [04 §7](../04-api-design.md) และไม่มี stack trace หลุด
- [ ] `parseEnv()` ทำให้ process จบทันทีเมื่อ env ผิด
- [ ] มี `createDb()` สำหรับต่อ Postgres ด้วย Drizzle

### S0-04 · `feat(service-kit): add internal jwt auth and service client`

✅ **เสร็จแล้ว** (PR #12) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:infra` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-03

ออกและตรวจ internal JWT ระหว่าง service และ client กลางสำหรับเรียก service อื่น ตาม [02 §6](../02-architecture.md) และ [ADR-0009](../adr/0009-microservices-boundaries.md)

**Acceptance**

- [ ] internal JWT มีอายุ 60 วินาที พร้อม claim `iss`, `sub`, `role`, `rid`
- [ ] ไม่มี token หรือ token ผิด → 401; `iss` หรือ role ไม่ได้รับอนุญาต → 403 (มี test)
- [ ] service client มี timeout 3 วินาที และ retry สูงสุด 2 ครั้งเฉพาะ call ที่ idempotent
- [ ] ปลายทางล่ม → `UPSTREAM_UNAVAILABLE`; ตอบผิดรูปแบบหรือ 5xx → `UPSTREAM_ERROR`
- [ ] ส่ง `X-Request-Id` ต่อให้ปลายทาง

### S0-05 · `feat: serve health endpoint from every service`

✅ **เสร็จแล้ว** (PR #12) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:gateway` `svc:identity` `svc:customer` `svc:repair` `svc:inventory` `svc:media` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-03

เติม `index.ts`, `app.ts` และ `env.ts` ของทั้ง 6 service ให้เปิดพอร์ตและตอบ `/health` ได้ PR นี้แตะหลาย service เพราะเป็นโครงเดียวกันทั้งหมด

**Acceptance**

- [ ] `pnpm dev` เปิดทั้ง 6 service ตามพอร์ตใน [02 §3](../02-architecture.md)
- [ ] `GET /health` ของแต่ละพอร์ตตอบ `ok`
- [ ] service ที่มี database รายงานสถานะ `db` ตามจริงเมื่อปิด Postgres

### S0-06 · `feat(gateway): add route table and aggregated health`

✅ **เสร็จแล้ว** (PR #13) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:gateway` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-04, S0-05

ส่งต่อ request ไปยัง service ตาม route table ใน [04 §2](../04-api-design.md) และรวมสถานะของทุก service

**Acceptance**

- [ ] path ใต้ `/api/v1` ไปถึง service ที่ถูกต้องตามตาราง (ส่วน composition `/history` และ `/public/tickets/:token` อยู่นอก Issue นี้)
- [ ] `GET /api/v1/health/all` แสดงสถานะรายตัว และบอกได้ว่าตัวไหนล่ม
- [ ] `/internal/*` ผ่าน gateway ได้ 404 (มี test)

### S0-07 · `feat(web): proxy api requests to the gateway`

✅ **เสร็จแล้ว** (PR #13) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-06

Spike ส่วน Next rewrite: ให้ `/api/*` วิ่งผ่านโดเมนของ web ไป gateway เพื่อให้ cookie เป็นของโดเมนเดียว ([02 §8](../02-architecture.md))

**Acceptance**

- [ ] `rewrites()` ใน `next.config.ts` ส่ง `/api/*` ไป `API_URL`
- [ ] <http://localhost:3000/api/v1/health/all> ตอบเหมือนเรียก gateway ตรงๆ
- [ ] ยืนยันว่า `Set-Cookie` จาก gateway ผ่าน rewrite ถึงเบราว์เซอร์

### S0-08 · `feat(service-kit): serve openapi docs per service`

✅ **เสร็จแล้ว** (PR #14) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:infra` `priority:should` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-03

Spike ส่วน OpenAPI: พิสูจน์ว่า schema จาก `contracts` ใช้สร้างเอกสาร API ของแต่ละ service ได้ ([ADR-0002](../adr/0002-api-contract.md))

**Acceptance**

- [ ] service ที่ใช้ `createApp()` มี `/openapi.json` และ `/docs` (Scalar)
- [ ] `/docs` แสดง `/health` และ test ยืนยันว่า route ที่ใช้ schema จาก `@mendwell/contracts` แสดงใน `/openapi.json` พร้อม field ครบ
- [ ] `/docs` และ `/openapi.json` ตอบ 404 เมื่อ `NODE_ENV=production`
- [ ] ตอบ Spike ของ ADR-0002 ว่า Hono RPC (`hc`) ใช้กับหลาย app ได้ไหม โดย web ไม่ import type จาก service แล้วบันทึกผลและสถานะลง ADR

### S0-09 · `feat(gateway): add dev-only stub login`

✅ **เสร็จแล้ว** (PR #13) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:gateway` `priority:should` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-06

Login ปลอมที่ [05 §4](../05-team-and-ownership.md) ระบุไว้ เพื่อให้พี่นอร์ททำหน้า login และ route guard ได้โดยไม่ต้องรอ identity จะถูกลบใน S1-04

**Acceptance**

- [ ] ใน dev เรียก `/api/v1/auth/login` แล้วได้ cookie `mw_session` และ `/auth/me` ตอบผู้ใช้ตัวอย่าง
- [ ] ใช้ไม่ได้เมื่อ `NODE_ENV=production` (มี test)

### S0-10 · `chore(customer): set up local environment and review contract`

- **Labels:** `type:chore` `svc:customer` `svc:inventory` `priority:must` `sprint:0`
- **Owner:** qonnow
- **ขึ้นกับ:** —

ตั้งเครื่องตาม [11 · Onboarding](../11-onboarding.md) และอ่านสัญญาที่ customer และ inventory ต้องให้บริการใน [04 §4](../04-api-design.md)

**Acceptance**

- [ ] ทำเช็กลิสต์ท้าย 11-onboarding ครบ
- [ ] อ่านสัญญาส่วน customer/inventory ที่ S0-02 ล็อกไว้แล้ว (PR #11) ถ้ามีจุดที่อยากแก้ให้เปิด Issue ก่อนเริ่มเขียนโค้ด
- [ ] ขั้นตอนไหนใน onboarding ทำตามไม่ได้ ให้แจ้งหรือเปิด PR แก้เอกสาร

### S0-11 · `chore(web): set up local environment and review contract`

- **Labels:** `type:chore` `svc:web` `svc:media` `priority:must` `sprint:0`
- **Owner:** SaBo4K
- **ขึ้นกับ:** —

ตั้งเครื่องตาม [11 · Onboarding](../11-onboarding.md) และอ่าน [04 §4](../04-api-design.md) ส่วน media กับ [02 §8](../02-architecture.md) เรื่องการเชื่อม web กับ gateway

**Acceptance**

- [ ] ทำเช็กลิสต์ท้าย 11-onboarding ครบ
- [ ] อ่านสัญญาส่วน media ที่ S0-02 ล็อกไว้แล้ว (PR #11) ถ้ามีจุดที่อยากแก้ให้เปิด Issue ก่อนเริ่มเขียนโค้ด
- [ ] ขั้นตอนไหนใน onboarding ทำตามไม่ได้ ให้แจ้งหรือเปิด PR แก้เอกสาร

### S0-12 · `chore(web): choose ui kit`

- **Labels:** `type:chore` `svc:web` `priority:must` `sprint:0`
- **Owner:** SaBo4K
- **ขึ้นกับ:** S0-11

เลือก UI kit ที่ใช้ทั้งเว็บ (ตัวเลือกตั้งต้นใน roadmap คือ shadcn) และให้ทีมเห็นชอบก่อนเริ่ม layout

**Acceptance**

- [ ] สรุปตัวเลือกและเหตุผลไว้ใน Issue และทีมเห็นชอบ
- [ ] ลองแสดงปุ่ม ฟอร์ม และตารางอย่างละ 1 ตัวใน `apps/web` ได้ และ `pnpm build` ผ่าน
- [ ] ใช้งานได้ที่จอ 360 px ([01 §3](../01-requirements.md))

### S0-13 · `chore(repo): verify m0 walking skeleton`

- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:0`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-07, S0-10, S0-11

ตรวจรับ Milestone M0 ตาม [06 §3](../06-roadmap.md) ก่อนเริ่ม Sprint 1

**Acceptance**

- [ ] `GET /api/v1/health/all` ผ่าน web → gateway → ทุก service ได้ `ok`
- [ ] ทั้ง 3 คนรัน `pnpm setup:env && pnpm db:up && pnpm dev` ในเครื่องตัวเองได้
- [ ] CI บน `main` เขียว

---

## Sprint 1 · Foundation

เป้าหมาย: Login ได้ และจัดการลูกค้า/อุปกรณ์ได้

### S1-01 · `feat(contracts): add auth and user schemas`

✅ **เสร็จแล้ว** (PR #14) — ไม่ต้องเปิด Issue ใหม่

- **Labels:** `type:feature` `svc:identity` `priority:must` `sprint:1`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-02

PR แบบ contract-first ของ identity ตาม [04 §3](../04-api-design.md) เพื่อให้หน้า login เริ่มได้ก่อน backend เสร็จ

**Acceptance**

- [ ] `schemas/auth.ts` ครอบคลุม `/auth/login`, `/auth/logout`, `/auth/me` และ `/users`
- [ ] response ของ user ไม่มี `password_hash`

### S1-02 · `feat(identity): add users and admin management`

- **Labels:** `type:feature` `svc:identity` `priority:must` `sprint:1`
- **Owner:** KumPong
- **ขึ้นกับ:** S1-01, S0-05

ตาราง `users` ([03 §3](../03-database.md)) และ API ให้ ADMIN จัดการผู้ใช้ (FR-02)

**Acceptance**

- [ ] มี migration ของตาราง `users` และรหัสผ่านเก็บด้วย argon2
- [ ] `GET/POST /users` และ `PATCH /users/:id` ใช้ได้เฉพาะ ADMIN (role อื่นได้ 403)
- [ ] ปิดใช้งานผ่าน `is_active` ไม่มีการลบจริง
- [ ] seed มีผู้ใช้ครบ 3 บทบาทสำหรับ dev

### S1-03 · `feat(identity): add login, logout and current user`

- **Labels:** `type:feature` `svc:identity` `priority:must` `sprint:1`
- **Owner:** KumPong
- **ขึ้นกับ:** S1-02

ล็อกอินด้วย email + password และเก็บ session เป็น JWT ใน cookie (FR-01, [04 §1](../04-api-design.md))

**Acceptance**

- [ ] login สำเร็จตั้ง cookie `mw_session` แบบ httpOnly, SameSite=Lax และ Secure ใน production
- [ ] รหัสผิด, ไม่มีผู้ใช้ และผู้ใช้ถูกปิดใช้งาน ตอบ 401 เหมือนกัน
- [ ] `/auth/logout` ล้าง cookie และ `/auth/me` คืนผู้ใช้ปัจจุบัน

### S1-04 · `feat(gateway): verify session and mint internal jwt`

- **Labels:** `type:feature` `svc:gateway` `priority:must` `sprint:1`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-06, S1-03

ตรวจ session ทุก request ที่ไม่ใช่ public แล้วออก internal JWT ส่งต่อให้ service ([02 §6](../02-architecture.md))

**Acceptance**

- [ ] ไม่มี cookie หรือ cookie หมดอายุ → 401 ยกเว้น `/auth/login`, `/public/*` และ `/health*`
- [ ] service ปลายทางได้ internal JWT ที่มี `sub` และ `role` ของผู้ใช้จริง
- [ ] internal JWT ที่ client ส่งมาเองไม่ถูกส่งต่อ
- [ ] ลบ login ชั่วคราวของ S0-09: `dev-auth.route.ts` กับ test ของมัน และตัวอย่างใน [11 §4](../11-onboarding.md) แล้วย้ายการตรวจ cookie ไป `session.middleware.ts` (เปลี่ยนแค่ `app.ts` ไม่ต้องแตะ route table)

### S1-05 · `feat(repair): define database schema`

- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:1`
- **Owner:** KumPong
- **ขึ้นกับ:** S0-05

สร้าง schema ของ repair DB ให้พร้อมสำหรับ ticket ใน Sprint 2 ([03 §5](../03-database.md))

**Acceptance**

- [ ] ตารางและ enum ครบตาม 03 §5 และ §2 พร้อม migration
- [ ] index ครบตาม [03 §10](../03-database.md) รวม partial unique ของ `quotations`
- [ ] เงินเป็น `numeric(12,2)` และไม่มี foreign key ไป database อื่น

### S1-06 · `feat(contracts): add customer and device schemas`

- **Labels:** `type:feature` `svc:customer` `priority:must` `sprint:1`
- **Owner:** qonnow
- **ขึ้นกับ:** S0-02

PR แบบ contract-first ของ API ภายนอกฝั่ง customer ตาม [04 §3](../04-api-design.md)

**Acceptance**

- [ ] `schemas/customer.ts` ครอบคลุมทุก endpoint ของ customer ใน 04 §3
- [ ] รายการแบบแบ่งหน้าใช้รูปแบบ `{data, page, pageSize, total}`

### S1-07 · `feat(customer): add internal device lookup`

- **Labels:** `type:feature` `svc:customer` `priority:must` `sprint:1`
- **Owner:** qonnow
- **ขึ้นกับ:** S0-02, S0-04, S0-05

**ทำก่อน CRUD** เพราะ repair ต้องใช้ `GET /internal/devices/:id` ทำ snapshot ตอนสร้าง ticket รวมการสร้างตาราง `customers` และ `devices` ([03 §4](../03-database.md)) ไว้ในงานนี้

**Acceptance**

- [ ] มี migration ของ `customers` และ `devices` พร้อม index ตาม [03 §10](../03-database.md) (ขั้นตอนอยู่ที่ [02 §5.2](../02-architecture.md))
- [ ] `GET /internal/devices/:id` คืนอุปกรณ์พร้อมลูกค้า ตรงตาม schema ของ S0-02 (มี contract test)
- [ ] ไม่พบ → 404; ไม่มี internal JWT → 401; `iss` ไม่ใช่ `repair` → 403

### S1-08 · `feat(customer): add customer and device crud`

- **Labels:** `type:feature` `svc:customer` `priority:must` `sprint:1`
- **Owner:** qonnow
- **ขึ้นกับ:** S1-06, S1-07

สร้าง แก้ไข และค้นหาลูกค้า พร้อมลงทะเบียนอุปกรณ์ (FR-10, FR-11)

**Acceptance**

- [ ] endpoint ของ customer ใน [04 §3](../04-api-design.md) ใช้ได้ครบ
- [ ] เบอร์ซ้ำ → `409 PHONE_EXISTS` พร้อมข้อมูลลูกค้าเดิม แม้พิมพ์คนละรูปแบบ
- [ ] TECHNICIAN อ่านได้อย่างเดียว ตามตารางสิทธิ์ใน [04 §1](../04-api-design.md)

### S1-09 · `feat(customer): add internal search`

- **Labels:** `type:feature` `svc:customer` `priority:must` `sprint:1`
- **Owner:** qonnow
- **ขึ้นกับ:** S1-07

`GET /internal/search?q=` ให้ gateway ใช้ทำ Service History Lookup ใน Sprint 2 (ส่วน customer ของ FR-12)

**Acceptance**

- [ ] `081-234-5678` และ `0812345678` ได้ผลเดียวกัน
- [ ] ค้นทะเบียนและ Serial ได้โดยไม่สนตัวพิมพ์เล็ก/ใหญ่ ช่องว่าง และขีด
- [ ] response ตรงตาม schema ของ S0-02 (มี contract test) และเรียกได้เฉพาะ `iss=gateway`

### S1-10 · `feat(web): add customer and device pages`

- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:1`
- **Owner:** qonnow
- **ขึ้นกับ:** S1-08, S1-11, S1-12

หน้ารายการ ค้นหา รายละเอียด และฟอร์มของลูกค้าและอุปกรณ์ ใน `src/app/**/customers`

**Acceptance**

- [ ] ค้นหา เพิ่ม และแก้ไขลูกค้า และเพิ่มอุปกรณ์ได้จากหน้าเว็บ
- [ ] เบอร์ซ้ำแสดงข้อความและลิงก์ไปลูกค้าเดิม
- [ ] มีสถานะกำลังโหลด ว่างเปล่า และ error

### S1-11 · `feat(web): add app shell, layout and theme`

- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:1`
- **Owner:** SaBo4K
- **ขึ้นกับ:** S0-12

โครงหน้าหลักของ dashboard พนักงาน: layout, เมนู, theme และตาราง/ฟอร์มพื้นฐานที่ทุกคนใช้ร่วมกัน

**Acceptance**

- [ ] มี layout พร้อมเมนูไปหน้าหลักของระบบ และข้อความเป็นภาษาไทย
- [ ] มีตารางและฟอร์มพื้นฐานให้หน้าอื่นเรียกใช้ซ้ำได้
- [ ] ใช้งานได้ทั้งจอคอมและมือถือ

### S1-12 · `feat(web): add typed api client`

- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:1`
- **Owner:** SaBo4K
- **ขึ้นกับ:** S0-07

ตัวเรียก API กลางของ web ที่ใช้ Zod จาก `@mendwell/contracts` ตรวจ response ([02 §8](../02-architecture.md)) เขียนเองด้วย `fetch` ที่ `apps/web/src/lib/api-client.ts` ไม่ใช้ Hono RPC — signature และพฤติกรรมที่ต้องมีอยู่ใน [ADR-0002](../adr/0002-api-contract.md) หัวข้อ "Client ของ web"

**Acceptance**

- [ ] เรียกผ่าน `/api/v1` ของโดเมนเดียวกัน ไม่มี URL ของ gateway ใน client
- [ ] แปลง error envelope เป็น error ที่มี `code`, `message` และ `requestId`
- [ ] type ของ response มาจาก schema ไม่เขียนซ้ำใน web
- [ ] response ที่ไม่ตรง schema และการต่อไม่ได้ กลายเป็น `ApiError` เหมือนกัน

### S1-13 · `feat(web): add login page and route guard`

- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:1`
- **Owner:** SaBo4K
- **ขึ้นกับ:** S1-01, S1-11, S1-12

หน้า login และ route guard กันหน้าพนักงาน (FR-01) ที่ `apps/web/src/proxy.ts` (Next.js 16 เปลี่ยนชื่อจาก `middleware.ts`) เริ่มได้ด้วย login ชั่วคราวของ S0-09 โดยไม่ต้องรอ S1-03 แต่ต้องทดสอบกับ identity จริงก่อนปิด Issue

**Acceptance**

- [ ] login สำเร็จไปหน้า dashboard; ไม่สำเร็จแสดงข้อความที่ไม่บอกว่า email หรือรหัสผ่านผิด
- [ ] ยังไม่ล็อกอินแล้วเปิดหน้าพนักงาน → ไปหน้า login; `/track/*` ยังเปิดได้โดยไม่ล็อกอิน
- [ ] มีปุ่ม logout และ session หมดอายุพากลับหน้า login
- [ ] ทดสอบกับ S1-03 และ S1-04 ของจริงแล้ว
