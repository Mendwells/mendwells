# 07 · Testing Strategy

**ผู้รับผิดชอบกลยุทธ์ (QA): KumPong** · ทุกคนเขียน test ของ service ตัวเอง

## 1. Test Pyramid (แบบ microservices)

| ชั้น                      | เครื่องมือ                                       | ทดสอบอะไร                                                                  | ที่อยู่                                                  | ใน CI                        |
| ----------------------- | --------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------- |
| **Unit**                | Vitest                                        | pure logic: คิดเงิน, state machine, normalize เบอร์/ทะเบียน, ticket code/token | `*.test.ts` ข้างไฟล์ หรือ `services/<name>/tests/unit/` | ทุก PR (job `quality`)        |
| **Service integration** | Vitest + `app.request()` + Postgres จริง       | route → service → DB **ของ service นั้น**; service ปลายทางถูก **mock**        | `services/<name>/tests/integration/`                 | ทุก PR (job `quality`)        |
| **Contract**            | Vitest + Zod ใน `packages/contracts`          | ผู้ให้บริการตอบตรง schema; ผู้เรียกใช้ schema เดียวกันแปลง response                  | `services/<name>/tests/contract/`                    | ทุก PR                        |
| **System / E2E**        | Playwright บน `docker compose --profile full` | flow หลักผ่านเบราว์เซอร์ + ทุก service จริง                                      | `e2e/`                                               | ทุก PR เข้า `main` หรือ nightly |

Test ของ `packages/*` อยู่ที่ `packages/<name>/tests/` ไม่ต้องใช้ Postgres และรันทุก PR ใน job `quality`

**หลักการ:** ลงแรงที่ Unit + Service integration + **การทดสอบความล้มเหลวของ saga** ก่อน — จุดที่พังแล้วเจ็บคือเงินและสต็อก ไม่ใช่ปุ่มสี

### Contract test คืออะไรในโปรเจคนี้

ไม่ใช้เครื่องมือ Pact — ใช้ Zod ชุดเดียวกันที่ `contracts` เป็น "สัญญา":

- **ฝั่งผู้ให้บริการ** (เช่น inventory): test ว่า response จริงของ `/internal/stock/deductions` ผ่าน `DeductionResponseSchema.parse()`
- **ฝั่งผู้เรียก** (เช่น repair): `inventory.client.ts` parse response ด้วย schema เดียวกัน; mock ใน test ของ repair สร้างจาก schema นั้น (ไม่เขียน JSON มือ) → ถ้า schema เปลี่ยน ทั้งสองฝั่งแดงพร้อมกัน

## 2. ข้อบังคับ — ต้องมี test เสมอ

| หัวข้อ                           | Service            | เคสที่ต้องมี                                                                                                                         |
| ------------------------------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| State machine                  | repair / contracts | ทุกการเปลี่ยนที่อนุญาต ✅ และตัวอย่างที่ไม่อนุญาต ❌ (table-driven จาก `TICKET_TRANSITIONS`)                                                 |
| คิดเงิน                          | repair             | VAT ปัดเศษ, จำนวนทศนิยมของค่าแรง, ผลรวมไม่เพี้ยนจาก floating point                                                                     |
| **Saga: สำเร็จ**                | repair + inventory | ใบ `SENT` → `APPROVED`, ticket `IN_PROGRESS`, สต็อกลด, มี movement, มี status log                                                   |
| **Saga: สต็อกไม่พอ**             | repair + inventory | inventory rollback ครบ (ไม่ตัดครึ่งๆ), ใบกลับเป็น `SENT`, ตอบ 409                                                                      |
| **Saga: อนุมัติซ้ำ/พร้อมกัน**        | repair             | `Promise.all` 2 request → ตัดสต็อกครั้งเดียว                                                                                          |
| **Saga: inventory ล่ม/timeout** | repair             | ใบค้าง `APPROVING`, ตอบ 202; เมื่อ inventory กลับมา **reconciler** ทำให้จบโดยไม่ตัดซ้ำ                                                   |
| **Saga: repair ตายหลังตัดแล้ว**   | repair             | จำลอง (throw ก่อน TX2) → reconciler เรียกซ้ำด้วย key เดิมได้ `DEDUCTED` เดิม แล้วจบ                                                      |
| Idempotency                    | inventory          | เรียก `deductions` ด้วย key เดิม 5 ครั้ง → ตัด 1 ครั้ง, คืนผลเดิม                                                                          |
| Stock invariant                | inventory          | หลังชุดเหตุการณ์สุ่ม `parts.stock_qty == SUM(stock_movements.delta)`                                                                   |
| Authorization                  | ทุก service         | route ที่ป้องกัน: ไม่มี internal JWT → 401, `iss`/role ผิด → 403 (matrix — ดูตัวอย่างที่ `packages/service-kit/tests/internal-auth.test.ts`) |
| Internal API ไม่รั่ว              | gateway            | `/internal/*` ผ่าน gateway ต้องไม่ถึง service (404)                                                                                  |
| Public portal                  | gateway + repair   | token ผิด → 404; response ไม่มี field ภายใน; เบอร์ถูก mask; media ล่ม → ยังตอบได้                                                        |
| History lookup                 | customer + gateway | เบอร์/ทะเบียนหลายรูปแบบได้ผลเท่ากัน; repair ล่ม → ธง `ticketsUnavailable`                                                               |
| Ticket code                    | repair             | สร้างพร้อมกัน 20 ใบ ไม่ซ้ำ                                                                                                            |

## 3. Test Data & Isolation

- **หนึ่ง DB ต่อ service** — test ใช้ `mendwell_<service>_test` (สร้างโดย `docker/postgres/init.sql`; CI ใช้ service container) **ห้ามชี้ไป dev DB**
- ก่อนชุด integration: รัน migration ของ service นั้น; ก่อนแต่ละ test: `TRUNCATE ... RESTART IDENTITY CASCADE` หรือห่อด้วย transaction แล้ว rollback
- **Service ปลายทางใน integration test เป็น mock** ที่สร้างจาก schema ใน `contracts` — ไม่ต้องเปิดหลาย service เพื่อเทสต์หนึ่ง service
- ใช้ factory function (`makeCustomer()`, `makeTicket()`) ไม่คัดลอก JSON ยาวๆ
- Vitest ตั้ง `fileParallelism: false` ไว้แล้วเพราะ integration ใช้ DB เดียวกัน

## 4. E2E Scenarios (Sprint 5, ทั้งระบบจริง)

| ID    | Scenario                                                                                                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E2E-1 | **Happy path:** login STAFF → สร้าง ticket → ช่างวินิจฉัย → ส่งใบเสนอราคา → เปิด `/track/:token` (viewport มือถือ) → อนุมัติ → ตรวจ stock ลดและสถานะ `IN_PROGRESS` → ปิดงาน → ส่งมอบ |
| E2E-2 | ลูกค้าปฏิเสธ → ทำใบ v2 → อนุมัติ v2                                                                                                                                          |
| E2E-3 | token มั่ว → 404 ที่ไม่เปิดเผยข้อมูล                                                                                                                                           |
| E2E-4 | **Chaos:** หยุด container inventory → กดอนุมัติ → portal แสดง "กำลังยืนยัน" → เปิด inventory → สถานะกลายเป็น `IN_PROGRESS` เอง และสต็อกลดครั้งเดียว                                 |
| E2E-5 | หยุด media → portal ยังแสดงสถานะ/ราคาได้ (ไม่มีรูป)                                                                                                                          |

## 5. Quality Gates

- PR merge ไม่ได้ถ้า CI แดง (job `quality` รัน test ทีละ service ตัวใดแดงก็แดงทั้ง job)
- Coverage: **ไม่ไล่ตัวเลขรวม** — เป้า business logic (service + lib + state machine + saga) ≥ 80% line coverage แบบ soft target
- Bug ที่เจอ → เขียน test ที่ทำให้แดงก่อนแก้ แล้วลิงก์ issue ใน commit

## 6. QA Process (KumPong)

1. ท้ายแต่ละ Sprint ทดสอบ flow ตาม acceptance criteria ใน [01](01-requirements.md) บน `docker compose --profile full` (ไม่ใช่แค่ `pnpm dev`)
2. เปิด issue `type:bug` พร้อมขั้นตอนทำซ้ำ + **`requestId` จากข้อความ error** + ภาพ/วิดีโอ
3. Bug ที่ทำให้ Must พัง = `priority:must` แก้ก่อนงานใหม่
4. ก่อน release (Sprint 6): regression เต็ม + ทดสอบบนมือถือจริง 2 เครื่อง + chaos E2E
