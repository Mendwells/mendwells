# 06 · Roadmap

> **เวลา:** โปรเจคนี้ **ไม่มีกำหนดส่ง** (KumPong ตัดสินใจ 15 ธันวาคม 2026) Sprint คือ **ลำดับงาน** ไม่ใช่กำหนดเวลา งานใน Sprint เสร็จแล้วค่อยไปต่อ ไม่ต้องตัดงานเพราะเวลา ส่วน **Cut line** (§2) มีไว้ใช้เมื่อทีมเลือกลดขอบเขตเอง  
> **ข้อเท็จจริงที่ต้องยอมรับ:** microservices เพิ่มงานโครงสร้าง (gateway, internal auth, saga, deploy หลายตัว) เมื่อเทียบกับ monolith — แผนนี้จึงใช้ Sprint 0 ทำ walking skeleton และเลื่อน media ไป Sprint 5

## 1. Sprint Plan (เรียงตามลำดับ ไม่กำหนดเวลา)

รายการ Issue ของแต่ละงาน: [Sprint 0–1](sprints/sprint-0-1-issues.md) · [Sprint 2–6](sprints/sprint-2-6-issues.md)

| Sprint                 | เป้าหมาย                              | KumPong                                                                                                                           | qonnow                                                                                                   | SaBo4K                                                      |
| ---------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **0** Skeleton         | ทุก service ตอบ `/health` ผ่าน gateway | `service-kit`, gateway route table + `/health/all`, ตั้ง Org/Repo/ruleset, **Spike:** contracts + Next rewrite + OpenAPI ต่อ service | clone → `pnpm setup:env && db:up && dev` ได้; อ่าน [04 §4](04-api-design.md)                               | เหมือนกัน + เลือก UI kit (shadcn?)                             |
| **1** Foundation       | Login ได้ + ลูกค้า/อุปกรณ์                | identity (users, login, JWT) + gateway session/internal JWT, schema ของ repair                                                    | customer: CRUD + **`/internal/devices/:id` ก่อน** + search + หน้าจอ                                        | web shell/layout/theme, หน้า login + route guard, API client |
| **2** Tickets          | สร้างและติดตามงานภายในร้าน              | repair: tickets + state machine + status log + clients ไป customer/inventory (mock ก่อน), `/history` ที่ gateway                     | inventory: parts CRUD + **`/internal/parts`** + `/internal/stock/check`; หน้า History Lookup              | ticket list + ฟอร์มสร้าง ticket, ตัวกรอง                       |
| **3** Quotation        | ทำและส่งใบเสนอราคาได้                  | repair: quotations (คิดเงิน, version, send) + **Quotation Builder UI**                                                              | inventory: stock adjustments + ledger + **`/internal/stock/deductions` (idempotent)** + หน้า Parts/ledger | ticket detail page (timeline, ปุ่มสถานะ, diagnosis)           |
| **4** Approval ⭐      | ลูกค้าอนุมัติ → ตัดสต็อก                    | public API + **rate limit ที่ gateway** + **saga + reconciler** + test ความล้มเหลว                                                   | low-stock alert, `release` endpoint, ปรับ UI ledger                                                       | **Customer Portal** (`/track/[token]`) รวมสถานะ APPROVING   |
| **5** Polish           | พร้อมพอร์ต                             | Playwright E2E, seed ข้าม service, deploy                                                                                          | Users admin UI, แก้ bug จาก QA                                                                            | **media service** + อัปโหลด UI, QR + หน้าพิมพ์, UX มือถือ         |
| **6** Release (buffer) | ปล่อย + เก็บงาน                        | Deploy production, README/GIF/ภาพหน้าจอ, v1.0.0                                                                                    | ช่วย docs/วิดีโอ demo                                                                                       | แก้ UI ตาม feedback                                          |

> **Rate limit ที่ gateway** ([04 §8](04-api-design.md)) อยู่ Sprint 4 เพราะเป็น sprint แรกที่มี `/public/*` และต้องเสร็จก่อน deploy ใน Sprint 5–6 ให้ทำ `/auth/login` ในงานเดียวกัน ระหว่าง Sprint 1–3 login ยังไม่จำกัดจำนวนครั้ง จึงห้ามเปิดระบบให้คนนอกเข้าถึง

## 2. Cut line (เรียงจากตัดก่อน)

ถ้าทีมเลือกลดขอบเขต ให้ตัดจากบนลงล่าง — **ห้ามตัดบรรทัดที่เป็น Must**

| ระดับ      | งาน                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| 🟥 Could  | แจ้งเตือน LINE (FR-62), ใบเสนอราคา PDF (FR-61), Dashboard (FR-63), deploy จริงครบทุก service (ใช้ demo ในเครื่อง) |
| 🟧 Should | **media service ทั้งก้อน** (FR-25), หน้าพิมพ์+QR (FR-60), Additional quotation (FR-34), Low-stock (FR-43)        |
| 🟩 Must   | gateway, identity, customer, repair, inventory, saga อนุมัติ, Portal                                          |

> ถ้าตัด Should ทั้งหมด ให้เก็บ "แสดง QR บนหน้า ticket" ไว้อย่างน้อย (สแกนจากจอได้)  
> **ทางถอยสถาปัตยกรรม:** ถ้า Sprint 3 จบแล้วยังไม่เสถียร ให้ยุบ `customer` + `inventory` เข้า `repair` เป็น module (เส้นแบ่ง module ใน [02](02-architecture.md) ออกแบบให้ยุบได้) — ตัดสินใจที่จุดตรวจ M1

## 3. Milestones

| Milestone              | เมื่อไหร่      | เกณฑ์ผ่าน                                                                                       |
| ---------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| **M0** Skeleton        | จบ Sprint 0 | `GET /api/v1/health/all` ผ่าน web→gateway→ทุก service, ทุกคนรัน dev ได้, CI เขียว                   |
| **M1** Internal MVP    | จบ Sprint 3 | STAFF สร้าง ticket → ทำและส่งใบเสนอราคาได้ (**จุดตรวจ:** ถ้า service ข้ามกันยังไม่นิ่ง ให้พิจารณาทางถอย)   |
| **M2** Demo flow ครบ   | จบ Sprint 4 | เล่น flow 5 ขั้นใน [00 §5](00-overview.md) ได้ รวมกรณี inventory ล่มระหว่างอนุมัติแล้ว reconciler ทำต่อได้ |
| **M3** Portfolio-ready | จบ Sprint 6 | README มีภาพ/GIF/diagram, v1.0.0, deploy หรือ demo ในเครื่องที่ทำซ้ำได้                               |

## 4. Risk Register

| #   | ความเสี่ยง                                                 |  โอกาส  | ผลกระทบ | วิธีรับมือ                                                                                                                                              |
| --- | -------------------------------------------------------- | :-----: | :-----: | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | KumPong เป็นคอขวด (gateway+identity+repair+kit + PM + QA) |   สูง    |   สูง    | walking skeleton ใน Sprint 0; service อื่นไม่พึ่ง repair; contract-first; ตัด Should/Could เร็ว; ใช้ AI workflow ([09](09-ai-workflow.md)) กับงานเอกสาร/โครง |
| R2  | **Overhead ของ microservices สูงเกินกำลังของทีม**            | กลาง–สูง |   สูง    | ใช้ service-kit/Dockerfile กลาง/`setup:env`; จุดตรวจ M1 + ทางถอยยุบเป็น module                                                                          |
| R3  | Saga/reconciler ซับซ้อนและ test ยาก                        |  กลาง   |   สูง    | ออกแบบเป็น idempotency key ตั้งแต่ต้น ([ADR-0004](adr/0004-stock-deduction.md)); เขียน test ความล้มเหลว (inventory ล่ม/ตอบช้า/ซ้ำ) ใน Sprint 4                |
| R4  | Contract ไม่ตรงกันระหว่างคน (ผู้เรียก/ผู้ให้บริการ)                |  กลาง   |  กลาง   | Zod ใน `contracts` ตัวเดียว + typecheck ทุกครั้ง + contract test ([07](07-testing-strategy.md))                                                          |
| R5  | ไม่คุ้น Hono/Drizzle/Next App Router/microservices          |  กลาง   |  กลาง   | Sprint 0 สอน skeleton; pair วันแรกของ service ใหม่                                                                                                    |
| R6  | Deploy 6 service มีค่าใช้จ่าย/จำกัดของแพ็กเกจฟรี                | กลาง–สูง |   ต่ำ    | demo ในเครื่องด้วย `docker compose --profile full up` + วิดีโอ; deploy เป็น Could                                                                         |
| R7  | Seed/ข้อมูลข้าม service ไม่สอดคล้อง (ไม่มี FK)                  |  กลาง   |   ต่ำ    | UUID คงที่ร่วมกัน ([03 §13](03-database.md)); E2E ตรวจ                                                                                                  |
| R8  | สมาชิกไม่ว่าง หรือโปรเจคยืดจนหมดแรง                           |  กลาง   |   สูง    | Cut line + demo-able ทุกครั้งที่จบ sprint ตั้งแต่ Sprint 4                                                                                                  |
