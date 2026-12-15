# 99 · สิ่งที่ปรับจาก Draft ของ Gemini

Stack ของ **Frontend (Next.js + TypeScript + Tailwind)** และ **Backend (Hono + TypeScript)** คงเดิมตามที่ล็อกไว้ ส่วนอื่นปรับตามตารางนี้

## 1. ที่ปรับและเหตุผล

| #   | Draft เดิม                                                     | ปรับเป็น                                                                                                             | เหตุผล                                                                                                                             |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `ticket_items` ผูกกับ ticket ตรงๆ                               | ตาราง **`quotations` (มีเวอร์ชัน) + `quotation_items`**                                                               | ถ้าลูกค้าปฏิเสธแล้วแก้ราคาใหม่ ประวัติใบเก่าจะหาย; ไม่มีที่เก็บว่า "ลูกค้าอนุมัติใบไหน เมื่อไหร่" ([ADR-0003](adr/0003-quotation-versioning.md))          |
| 2   | ตัดสต็อกโดยลด `parts.stock_qty`                                 | เพิ่ม **`stock_movements` (ledger)** + `CHECK (stock_qty >= 0)` + atomic `UPDATE ... WHERE stock_qty >= q`           | ตรวจย้อนหลังได้ว่าสต็อกหายไปไหน, กัน race condition เมื่ออนุมัติพร้อมกัน ([ADR-0004](adr/0004-stock-deduction.md))                             |
| 3   | ลูกค้าเข้าด้วย `ticket_code` (ไม่ได้ระบุกลไก)                        | เพิ่ม **`public_token`** สุ่มยาว                                                                                       | `ticket_code` เรียงเลขเดาได้ — ใครก็ดู/อนุมัติงานคนอื่นได้ ([ADR-0008](adr/0008-public-access-token.md))                                    |
| 4   | Role: `ADMIN`, `TECHNICIAN`                                   | เพิ่ม **`STAFF`**                                                                                                    | พนักงานหน้าร้านรับเครื่อง/ส่งมอบ ไม่ควรมีสิทธิ์ระดับ ADMIN                                                                                     |
| 5   | Status: 6 ค่า ไม่มีทางออกเมื่อปฏิเสธ/ยกเลิก                          | เพิ่ม **`CANCELLED`** + เส้นทางกลับ `WAITING_APPROVAL → DIAGNOSING` + state machine เป็นตาราง                           | ครบทุกกรณีจริง ([04 §6](04-api-design.md))                                                                                           |
| 6   | `estimated_cost` ใน ticket                                    | ตัดออก (ใช้ `total` ของ quotation)                                                                                   | ข้อมูลซ้ำ จะเพี้ยนจากกัน                                                                                                                |
| 7   | ไม่มีกลไกเก็บรูป (แต่ feature พูดถึงรูปถ่าย)                           | เพิ่ม **`ticket_attachments`** + S3-compatible storage                                                               | ([ADR-0007](adr/0007-attachment-storage.md))                                                                                      |
| 8   | ไม่ระบุชนิดเงิน                                                   | `numeric(12,2)` + คำนวณเป็นสตางค์ + snapshot ราคาในใบ                                                                | กัน floating-point; ราคาอะไหล่เปลี่ยนต้องไม่กระทบใบเก่า ([ADR-0006](adr/0006-money-handling.md))                                         |
| 9   | ค้นประวัติด้วยเบอร์/ทะเบียนตรงๆ                                     | เพิ่มคอลัมน์ `*_normalized` + index                                                                                    | `081-234-5678` กับ `0812345678` ต้องเจอกัน                                                                                           |
| 10  | `ticket_code` ไม่ระบุวิธีออกเลข                                   | ตาราง `ticket_counters` + upsert atomic                                                                            | กันเลขซ้ำเมื่อสร้างพร้อมกัน                                                                                                              |
| 11  | โครงเดี่ยว `backend/` + `frontend/`                             | **pnpm monorepo ของ microservices**: `apps/web`, `services/*` (6 ตัว), `packages/contracts`, `packages/service-kit` | แชร์ Zod schema/enum/state machine ได้จริง ([ADR-0001](adr/0001-monorepo-pnpm.md), [ADR-0009](adr/0009-microservices-boundaries.md)) |
| 12  | Validation: Zod + `@hono/zod-validator` + `@hono/zod-openapi` | ใช้ `@hono/zod-openapi` ตัวเดียว                                                                                      | ซ้ำซ้อนกัน; zod-openapi ทำ validate + สร้าง OpenAPI ให้อยู่แล้ว                                                                           |
| 13  | Testing: Vitest                                               | + Playwright E2E + กลยุทธ์ชัดเจน                                                                                      | ([07](07-testing-strategy.md))                                                                                                    |
| 14  | DevOps: Docker Compose อย่างเดียว                               | + GitHub Actions CI/CD, GHCR, Dependabot                                                                           | ตามโจทย์ข้อ 4                                                                                                                       |
| 15  | Lint/format ไม่ระบุ                                             | Biome                                                                                                              | ([ADR-0005](adr/0005-biome.md))                                                                                                   |

## 1.1 การเปลี่ยนรอบสอง: ตั้งชื่อใหม่ + Monolith → Microservices

| #   | เดิม (รอบแรก)                   | เปลี่ยนเป็น                                                                                                   | เหตุผล                                                                      |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 16  | ชื่อโปรเจค FixFlow               | **Mendwell** (`@mendwell/*`, ticket code `MW-yyMMdd-NNNN`, cookie `mw_session`)                            | ชื่อเดิมเป็นคำทั่วไป; ค้นแล้วไม่พบผลิตภัณฑ์ซ้ำ (ไม่ใช่การตรวจเครื่องหมายการค้า)              |
| 17  | `apps/api` เป็น API ตัวเดียว      | 6 service: gateway, identity, customer, repair, inventory, media                                           | ผู้ใช้ขอ ([ADR-0009](adr/0009-microservices-boundaries.md)); ยังอยู่ใน repo เดียว |
| 18  | DB เดียว มี FK ข้ามตาราง          | **database per service** ไม่มี FK ข้าม service ใช้ snapshot ([ADR-0010](adr/0010-database-per-service.md))     | ขอบเขตข้อมูลชัด ไม่แอบ join ข้าม service                                        |
| 19  | อนุมัติ+ตัดสต็อกใน transaction เดียว | **Saga** + inventory idempotent + reconciler + สถานะ `APPROVING` ([ADR-0004](adr/0004-stock-deduction.md)) | ไม่มี transaction ข้าม DB                                                     |
| 20  | `packages/shared`              | `packages/contracts` (Zod/enum/state machine) + `packages/service-kit` (โครง service ร่วม)                  | แยกสัญญา ออกจากโค้ดโครงสร้าง                                                  |
| 21  | Auth ที่ API ตัวเดียว              | session cookie ที่ gateway + internal JWT อายุ 60 วินาที ระหว่าง service                                         | ไม่ให้ service เชื่อ request ที่มาจากไหนก็ได้                                      |

> **ราคาที่ต้องจ่าย:** deploy 6 container, ต้องทดสอบความล้มเหลวข้าม service, KumPong ถือโค้ดหนักขึ้น — ดูทางถอยใน [06 §2](06-roadmap.md)

## 2. ที่คงไว้จาก Draft

- แนวคิดหลัก: Tracking Portal ไม่ต้องล็อกอิน, Online Quotation Approval, Service History Lookup, Parts Inventory Deduction
- PostgreSQL + Drizzle ORM, Hono OpenAPI + Scalar, Vitest
- โครง module `routes / schema / service` ใน backend และไฟล์ `app.ts` / `index.ts` แยกกัน
- ชุดสถานะ 6 ค่าเดิม (เพิ่มเฉพาะ `CANCELLED`)
- สคริปต์เริ่มต้น: `docker compose up -d postgres` → copy `.env` → `drizzle-kit push` → seed → dev → test (ย้ายไปอยู่ใน README และ `package.json` scripts)

## 3. ข้อสังเกตที่ควรรู้

- Draft เดิมใช้ชื่อ "FixFlow" — เปลี่ยนเป็น **Mendwell** แล้ว แต่ **ยังไม่ได้ตรวจเครื่องหมายการค้า** (ค้นเว็บแล้วไม่พบผลิตภัณฑ์ซ้ำ) ควรตรวจอีกครั้งก่อนใช้เชิงธุรกิจ
- ไฟล์ `Note.txt` ใน zip ว่างเปล่า จึงไม่มีข้อมูลเพิ่มเติมจากส่วนนั้น
