# 05 · ทีมและการแบ่งงาน

## 1. สมาชิกและบทบาท

| สมาชิก           | GitHub     | บทบาทโปรเจค      | บทบาทด้านโค้ด                                                                                       | สัดส่วนโค้ดโดยประมาณ |
| --------------- | ---------- | ---------------- | ------------------------------------------------------------------------------------------------- | ----------------- |
| อนันยศ (KumPong) | `@KumPong` | **PM · SA · QA** | `gateway`, `identity`, `repair` (+ saga), `service-kit`, `contracts`, CI/CD, Quotation Builder UI | ~55%              |
| บอน             | `@qonnow`  | Developer        | `customer` + `inventory` (service เต็มตัว ทั้ง BE+FE)                                                 | ~22%              |
| พี่นอร์ท           | `@SaBo4K`  | Developer        | `media` service + `apps/web` shell + Customer Portal + QR/พิมพ์                                     | ~23%              |

> **สมมติฐาน:** ผมจัดตามธรรมชาติของงาน (ความเสี่ยง/ความซับซ้อน) โดยยังไม่ทราบระดับประสบการณ์ของ Bon และพี่นอร์ท — KumPong ปรับได้ ถ้าสลับงานให้แก้ตารางนี้และ `.github/CODEOWNERS` พร้อมกัน  
> **ข้อสังเกตตรงๆ:** microservices ทำให้ภาระโค้ดของ KumPong หนักขึ้น (gateway + identity + repair + kit) จึงตั้ง Sprint 0 ให้ทำ **walking skeleton** (§5) เพื่อให้อีกสองคนเริ่มจาก service ที่ทำงานได้แล้ว ไม่ใช่หน้าเปล่า

## 2. หลักคิดการแบ่ง

1. **หนึ่ง service = หนึ่งเจ้าของ** (ยกเว้น `repair` ที่ KumPong ถือเอง เพราะรวมกฎธุรกิจที่ซับซ้อนที่สุด) — ownership ชัด ลด merge conflict เพราะแต่ละคนแก้คนละโฟลเดอร์
2. **Vertical slice:** เจ้าของ service ทำทั้ง BE และหน้าจอที่ตรงกับ service นั้นใน `apps/web`
3. **งานที่เสี่ยงสุดอยู่กับ KumPong** (saga, state machine, gateway/auth) เพราะเป็นจุดขายของพอร์ตและเป็น QA เอง
4. **Bon ได้ 2 service ที่ขอบเขตชัดเจน** (customer = CRUD+ค้นหา, inventory = ledger + idempotency) — inventory ให้โจทย์ที่ท้าทายพอ (การตัดสต็อกแบบ idempotent/atomic) โดยมี API ที่ระบุชัดใน [04 §4](04-api-design.md)
5. **พี่นอร์ทได้งานที่เห็นผลทางภาพ** และ service ขนาดเล็กที่เป็นอิสระ (media) ซึ่งตัดทิ้งได้ถ้าเวลาไม่พอโดยไม่กระทบระบบ

## 3. Ownership ต่อ Service / Package

| ส่วน                                                                                      | Owner             | ขอบเขต                                                                                                                    |
| ---------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `packages/service-kit`                                                                   | **KumPong**       | app factory, env, errors, internal-auth, service-client, db helper — ทุกคนใช้ ห้ามแก้ตรงๆ ให้เปิด issue/PR ให้ KumPong รีวิว       |
| `packages/contracts`                                                                     | **KumPong** (รวม) | แต่ละไฟล์ใน `schemas/` เป็นของเจ้าของ service นั้น (ดู CODEOWNERS) — `enums`, `ticket-transitions`, `error-codes` เป็นของ KumPong |
| `services/gateway`                                                                       | **KumPong**       | session, route table, rate limit, composition (history, public portal)                                                    |
| `services/identity`                                                                      | **KumPong**       | users, login, JWT                                                                                                         |
| `services/repair`                                                                        | **KumPong**       | tickets, state machine, quotations, **saga + reconciler**, public API, clients ไป customer/inventory                      |
| `services/customer`                                                                      | **qonnow**        | customers, devices, `/internal/search`, `/internal/devices/:id`                                                           |
| `services/inventory`                                                                     | **qonnow**        | parts, stock adjustments/ledger, **`/internal/stock/*` (deduction, check, release)**                                      |
| `services/media`                                                                         | **SaBo4K**        | attachments, S3, presigned URL                                                                                            |
| `apps/web` shell, login, route guard, ตาราง/ฟอร์มพื้นฐาน, ticket list+create, ticket detail | **SaBo4K**        |                                                                                                                           |
| `apps/web` Customer Portal `/track/[token]`                                              | **SaBo4K**        |                                                                                                                           |
| `apps/web` ลูกค้า/ค้นประวัติ, อะไหล่/ledger                                                    | **qonnow**        | `src/app/**/customers`, `**/parts`                                                                                        |
| `apps/web` Quotation Builder                                                             | **KumPong**       | `src/app/**/quotations`                                                                                                   |
| `docker/`, `.github/`, `scripts/`, `docs/`                                               | **KumPong**       |                                                                                                                           |
| Test strategy, E2E, bug triage                                                           | **KumPong** (QA)  | ทุกคนเขียน test ของ service ตัวเอง                                                                                           |
| Backlog, sprint planning, release                                                        | **KumPong** (PM)  |                                                                                                                           |

## 4. การพึ่งพากันระหว่าง service (ใครเรียกใคร)

| Service                              | เรียก                | ดังนั้นเจ้าของต้องประสานกับ                                                                |
| ------------------------------------ | ------------------- | ------------------------------------------------------------------------------------ |
| repair                               | customer, inventory | KumPong ↔ qonnow: **สัญญา internal API** ([04 §4](04-api-design.md)) ต้องล็อกก่อนเริ่มเขียน |
| gateway                              | ทุก service          | KumPong ↔ ทุกคน: route table                                                          |
| customer, inventory, media, identity | ไม่เรียกใครเลย        | ทำงานอิสระได้ — **เริ่มได้ทันทีโดยไม่ต้องรอ repair**                                          |

> ข้อดีของ dependency graph ที่ไม่มีวงจร: Bon และพี่นอร์ทไม่ถูกบล็อกโดย service ของ KumPong; ผู้ที่ถูกบล็อกคือ KumPong ที่ต้องรอ customer/inventory → แก้ด้วย **contract-first + mock** (repair เขียนโดย mock client จน service จริงเสร็จ)

| ผู้รอ                               | รอใคร           | เรื่อง                                                 | วิธีลดการรอ                                                                              |
| --------------------------------- | --------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| SaBo4K (web shell/login)          | KumPong         | identity + gateway auth                              | Sprint 0 walking skeleton มี login ปลอมๆ ใช้ได้ก่อน                                        |
| SaBo4K (create-ticket form)       | qonnow, KumPong | customer API, repair `POST /tickets`                 | contract PR ก่อน; ใช้ MSW/ข้อมูลตัวอย่าง                                                     |
| KumPong (repair → customer)       | qonnow          | `GET /internal/devices/:id`                          | qonnow ทำ endpoint นี้ **ก่อน** CRUD อื่นใน Sprint 1                                        |
| KumPong (Quotation Builder, saga) | qonnow          | `GET /parts`, `/internal/parts`, `/internal/stock/*` | qonnow ทำ `GET /internal/parts` และ `deductions` ใน Sprint 2–3 ตาม [06](06-roadmap.md) |

## 5. Sprint 0: Walking Skeleton (ผู้รับผิดชอบ KumPong)

เป้า: **ยิง `GET /api/v1/health/all` ผ่าน web → gateway → ทุก service ได้และได้ `ok`** ก่อนใครเริ่มเขียน feature

- `service-kit`: app factory + `/health` + request-id + internal-auth + error envelope
- ทุก service: `index.ts`/`app.ts` ที่ตอบ `/health` ได้ (ใช้ service-kit)
- gateway: route table + `/health/all`
- login ชั่วคราวสำหรับ dev (`should`) เพื่อให้ web ไม่ต้องรอ identity — ลบใน S1-04
- `pnpm setup:env && pnpm db:up && pnpm dev` รันทั้งระบบได้, CI เขียว

หลังจากนี้ทุกคนเริ่มเพิ่ม module ของตัวเองบน skeleton เดียวกัน

## 6. Working Agreement

**Git**

- ห้าม push ตรงเข้า `main` — ทำผ่าน PR เสมอ ([08](08-cicd-and-git-workflow.md))
- 1 PR = 1 เรื่อง, เป้า ≤ ~400 บรรทัด; **PR ที่แตะหลาย service ต้องมีเหตุผล** (ปกติ 1 PR = 1 service + `contracts`)
- ทุก PR ต้องมี reviewer อย่างน้อย 1 คนที่ไม่ใช่ผู้เขียน; CODEOWNERS ขอ review จากเจ้าของโดยอัตโนมัติ — **ข้อยกเว้นชั่วคราว:** PR ของ KumPong ใช้ bypass ของ admin ได้จนกว่าสมาชิกจะเข้าทีมครบ ([08 §3](08-cicd-and-git-workflow.md))
- PR ของ KumPong ให้ Bon/พี่นอร์ทรีวิวสลับกัน (ฝึกอ่านโค้ด BE หลัก) ส่วน PR สองคนนั้น KumPong รีวิวเป็นหลัก

**การเปลี่ยน contract (กฎเหล็กของ microservices)**

- เพิ่ม field = ทำได้เลย (optional ก่อน) · **ลบ/เปลี่ยนชนิด field หรือ endpoint = ต้องประกาศในกลุ่มและแก้ฝั่งผู้เรียกใน PR เดียวกัน**
- แก้ `packages/contracts` → ทุก service ที่ใช้ต้อง typecheck ผ่าน (CI ตรวจให้)

**การสื่อสาร**

- Daily async: โพสต์ 3 บรรทัด (เมื่อวานทำอะไร / วันนี้ทำอะไร / ติดอะไร)
- Sprint planning ตอนเริ่ม sprint (30 นาที) · Demo + Retro ตอนจบ sprint (30 นาที) — sprint ไม่มีกำหนดเวลา ([06](06-roadmap.md))
- ติด blocker เกิน 2 ชั่วโมง ให้ถามทันที

**Definition of Done (DoD)** — Issue ปิดได้เมื่อ

- [ ] CI ผ่านทั้งหมด (lint, typecheck, test, build, docker-build)
- [ ] มี test ตาม [07](07-testing-strategy.md) (รวม contract/integration ถ้าแตะ endpoint ข้าม service)
- [ ] อัปเดต Zod schema ใน `contracts` + `docs/` ที่เกี่ยวข้องใน PR เดียวกัน
- [ ] อัปเดต `.env.example` ถ้ามี config ใหม่
- [ ] มีคน review และ approve แล้ว
- [ ] ทดลองรันบน `pnpm dev` ทั้งระบบแล้ว (ไม่ใช่แค่ service เดียวเขียว)

## 7. Label มาตรฐานของ Issue

`type:feature` `type:bug` `type:chore` `type:docs` · `svc:gateway` `svc:identity` `svc:customer` `svc:repair` `svc:inventory` `svc:media` `svc:web` `svc:infra` · `priority:must` `priority:should` `priority:could` · `sprint:0` … `sprint:6` · `blocked`
