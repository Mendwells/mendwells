---

id: PLAN-003
title: S0-02 ล็อกสัญญา internal API ใน packages/contracts (โค้ด + แก้ docs ตาม N1-N5)
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0002, ADR-0004, ADR-0009, ADR-0010]
---

# PLAN-003 · S0-02 สัญญา internal API

## 1. เป้าหมาย

ทำ Issue S0-02 ให้เสร็จ เพื่อให้ Bon (customer, inventory) และ P'North (media) เริ่มเขียน service ของตัวเองได้ ผลลัพธ์คือ schema ของ internal API ทั้ง 10 endpoint, enum ที่ใช้ร่วมกัน และ error code ครบ ใน `@mendwell/contracts` พร้อม docs ที่ตรงกับโค้ด

## 2. การตัดสินใจและข้อยกเว้น (KumPong ต้องอ่านก่อนอนุมัติ)

**ข้อยกเว้นของกติกา "KumPong เขียนโค้ดเอง":** KumPong สั่งให้ Executor ทำ S0-02 ทั้งโค้ด เพื่อปลดบล็อกเพื่อนร่วมทีม ข้อยกเว้นนี้ **ใช้กับ S0-02 เท่านั้น** และอยู่ในไฟล์ตามข้อ 6 เท่านั้น S0-03 เป็นต้นไป KumPong เขียนเอง

**คำตอบ N1-N5 ใน `docs/sprints/sprint-0-guide.md` §13 ใช้ตามคอลัมน์ "ข้อเสนอ" ทั้งหมด** (KumPong อนุมัติโดยเปลี่ยน status เป็น approved ถ้าไม่เห็นด้วยข้อไหนให้แก้ตรงนี้ก่อน):

| #   | คำตอบที่ใช้                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------- |
| N1  | schema ของ internal API อยู่ใน `schemas/internal.ts` ไฟล์เดียว และเพิ่มข้อยกเว้นนี้ใน ADR-0002                                          |
| N2  | `ids` และ `deviceIds` คั่นด้วย comma, ตอบเฉพาะที่พบ (id ที่ไม่พบไม่ใช่ error); `tickets/:id/summary` มีอย่างน้อย id, สถานะ, `technicianId` |
| N3  | `stock/check` รับ `items[]` แบบเดียวกับ deductions, ตอบ 200 เสมอ พร้อมรายการที่ไม่พอ                                                 |
| N4  | ใช้ `quantity` ทุกที่ ให้ตรงกับ `quotation_items.quantity` และแก้ `docs/03` §6 จาก `qty` เป็น `quantity`                              |
| N5  | `release` ด้วย key ที่ไม่มี → `404 NOT_FOUND`; เรียกซ้ำหลังคืนแล้ว → ตอบ `RELEASED` เดิม                                                 |

**N6 (เฉพาะส่วนที่จำเป็นต่อ S0-02):** เพิ่ม vitest และ script `test` ให้ `packages/contracts` พร้อมขั้นรันใน CI 1 ขั้น เพราะ schema ที่ไม่มี test ตรวจรูปร่างจะพังเงียบๆ ส่วน `service-kit` ยังไม่ทำ (S0-03)

## 3. ขอบเขต

**ทำ**

- เขียน `packages/contracts/src/{enums,error-codes,index}.ts` และ `schemas/internal.ts`
- เขียน test ของ schema ใน `packages/contracts/tests/`
- เพิ่ม vitest + script `test` ใน `packages/contracts/package.json` และขั้น test ใน `ci.yml`
- แก้ docs ตามข้อ 6

**ไม่ทำ:** `ticket-transitions.ts` (ไม่อยู่ใน S0-02), schema ภายนอก (`customer.ts`, `part.ts`, `media.ts`, `auth.ts`, `ticket.ts`, `quotation.ts`, `public.ts`), `service-kit`, `services/*`, `apps/web`, N7-N13

## 4. ขั้นตอน (checklist)

อ่านก่อน: `docs/sprints/sprint-0-guide.md` §3 และ §13, `docs/04-api-design.md` §4 §7 §8, `docs/03-database.md` §2 §5 §6, ADR-0002, ADR-0004

- [x] 1. `enums.ts`: Zod enum + type เฉพาะที่ internal API ต้องใช้ ตามค่าใน `docs/03` §2 (เช่น `deduction_status`, สถานะ ticket ที่ `tickets/:id/summary` ส่งกลับ) **ห้ามเพิ่มค่าที่ docs ไม่มี** ถ้า enum ที่ต้องใช้ไม่อยู่ใน docs ให้หยุดและถาม
- [x] 2. `error-codes.ts`: ครบ 12 code ตาม `docs/04` §7 พร้อม type ของ error envelope `{ error: { code, message, details?, requestId } }` และ map code → HTTP status แก้เลขหัวข้อในคอมเมนต์บรรทัดแรกเป็น §7 (N12)
- [x] 3. `schemas/internal.ts`: request + response ของ 10 endpoint ตามตารางใน guide §3 และคำตอบ N1-N5 ข้างบน แต่ละ endpoint export schema แยก (query/params/body/response) และ type ที่ infer จาก schema
- [x] 4. `index.ts`: re-export ทั้งหมด (เปิดได้ทางเดียวที่ `.`)
- [x] 5. เพิ่ม vitest เป็น devDependency ของ contracts และ script `"test": "vitest run"` เขียน test ใน `packages/contracts/tests/internal.test.ts` อย่างน้อย: (ก) ตัวอย่างข้อมูลที่ถูกต้องของทุก endpoint ผ่าน schema, (ข) กรณีไม่ถูกต้องที่สำคัญ: `quantity` ติดลบ/ทศนิยม/0, `idempotencyKey` ไม่ตรงรูปแบบ `quotation:<id>`, `items` ว่าง, (ค) จำนวน endpoint ที่ export ได้ 10 ตัว
- [x] 6. `ci.yml`: เพิ่ม 1 ขั้นใน job `quality` หลัง typecheck เพื่อรัน test ของ `packages/*` (เช่น `pnpm --filter "./packages/*" --if-present test`) ห้ามแก้ส่วนอื่นของ workflow
- [x] 7. แก้ docs ตามข้อ 6 แล้ว `pnpm install`, `pnpm format`, `pnpm lint`, `pnpm build:packages`, `pnpm typecheck`, `pnpm --filter "./packages/*" test` ให้ผ่านทั้งหมด

## 5. กติกาการออกแบบ schema (ล็อกแล้ว)

- เงินเป็น string ทศนิยม 2 ตำแหน่ง เช่น `"1250.00"` ไม่ใช่ number
- วันเวลาเป็น ISO-8601 UTC string
- JSON ใช้ `camelCase`
- `idempotencyKey` รูปแบบ `quotation:<quotationId>`
- จำนวนของ PART เป็นจำนวนเต็ม และต้อง > 0
- Response ของ `devices/:id` ต้องมีข้อมูลครบสำหรับคอลัมน์ snapshot ใน `repair_tickets` (`docs/03` §5): customerId, deviceId, ชื่อและเบอร์ลูกค้า, ประเภทอุปกรณ์, รุ่น, ทะเบียน/Serial
- ถ้าเอกสารไม่ได้ระบุ field ที่ต้องใช้และ N1-N5 ไม่ครอบคลุม **ให้หยุดและถาม ห้ามเดา** ยกเว้นเป็นรายละเอียดเล็กที่แก้ได้ในประโยคเดียว ให้ตั้งค่าที่ปลอดภัยกว่าและรายงานในรายงานผล

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                          | สร้าง/แก้ | หมายเหตุ                                                         |
| -------------------------------------------- | ------- | --------------------------------------------------------------- |
| `packages/contracts/src/enums.ts`            | แก้      | เฉพาะ enum ที่ internal API ใช้                                    |
| `packages/contracts/src/error-codes.ts`      | แก้      | 12 code + envelope type                                         |
| `packages/contracts/src/schemas/internal.ts` | แก้      | 10 endpoint                                                     |
| `packages/contracts/src/index.ts`            | แก้      | re-export                                                       |
| `packages/contracts/tests/internal.test.ts`  | สร้าง    | test ของ schema                                                 |
| `packages/contracts/package.json`            | แก้      | vitest + script `test`                                          |
| `pnpm-lock.yaml`                             | แก้      | จาก `pnpm install`                                              |
| `.github/workflows/ci.yml`                   | แก้      | เพิ่ม 1 ขั้นรัน test ของ packages                                    |
| `docs/04-api-design.md`                      | แก้      | §4 ใส่ field, query format, error ตาม N2/N3/N5; แก้ที่อื่นเท่าที่ขัดกับ N4 |
| `docs/03-database.md`                        | แก้      | §6 `qty` → `quantity`                                           |
| `docs/adr/0002-api-contract.md`              | แก้      | ข้อยกเว้น: schema ของ internal API อยู่ใน `internal.ts` ไฟล์เดียว     |
| `docs/sprints/sprint-0-guide.md`             | แก้      | §13 ทำเครื่องหมายว่า N1-N5 ตัดสินใจแล้ว (อ้าง PLAN-003)                |

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm build:packages`, `pnpm typecheck`, `pnpm lint` และ test ของ contracts ผ่าน
- [x] นับ endpoint ใน `internal.ts` ได้ 10 ตัวตรงกับตาราง `docs/04` §4
- [x] error code ใน `error-codes.ts` ตรงกับตาราง `docs/04` §7 ครบ 12 ตัว
- [x] `docs/04` §4 บอก field ของ request/response ครบพอให้ Bon และ P'North เขียน provider ได้โดยไม่ต้องถามเพิ่ม
- [x] ไม่มีคำว่า `qty` ที่เป็นชื่อ field ของจำนวนใน docs/03 §6 และ docs/04 และไม่มีใน `contracts` (ชื่อคอลัมน์ `stock_qty` ใน docs/03 เป็นคนละเรื่อง ไม่ต้องแก้)
- [x] `git status` มีแต่ไฟล์ในตารางข้อ 6 และไฟล์แผนนี้ ไม่มี `TODO.local.md`

## 8. ข้อห้าม

- ห้ามแก้โค้ดนอกไฟล์ในข้อ 6 โดยเฉพาะ `services/*`, `packages/service-kit`, `apps/web`
- ห้ามแตะ workflow อื่นนอกจาก `ci.yml` ตามข้อ 4.6, ห้ามแตะ `TODO.local.md`, `.env*`
- ห้ามเพิ่ม dependency นอกจาก vitest (ให้ใช้เวอร์ชันที่ตรงกับที่ repo ใช้ถ้ามีอยู่แล้ว)
- ห้ามรัน `gh` ที่เขียนข้อมูล, ห้าม commit/push (KumPong ตรวจ `git diff` เองก่อน)
- ห้ามใส่ secret ใน test หรือเอกสาร

## 9. ความเสี่ยง / คำถามค้าง

- N1-N5 เป็นข้อเสนอของคู่มือที่ยังไม่ผ่านการยืนยันจาก Bon และ P'North ซึ่งเป็นผู้ใช้ endpoint ควรให้ทั้งสองคอมเมนต์ใน PR ก่อน merge (ตามเกณฑ์ "เสร็จเมื่อ" ของ S0-02)
- การเพิ่มขั้น test ใน `ci.yml` ยังไม่เคยรันบน GitHub จริง ผลของ `--if-present` กับ filter แบบ path ต้องตรวจจากการรันใน PR
- ถ้า enum ที่ internal API ต้องใช้ไม่อยู่ใน `docs/03` §2 ให้หยุดถามตามข้อ 4.1

---

## รายงานผล

ทำครบทั้ง 7 ข้อ บน branch `feat/internal-contracts` (แตกจาก `origin/main`) — ไม่ได้ commit, push หรือรัน `gh`

**สิ่งที่ KumPong อนุมัติเพิ่มก่อนเริ่ม**

- field ของ response ทุก endpoint ที่เอกสารยังไม่ได้ระบุ ตามที่บันทึกใน `docs/04` §4 รวม `ticketId` และ `activeQuotationStatus` ใน `public/tickets/:token`
- `packages/contracts/tsconfig.json`: เพิ่ม `tests` ใน `include` เพื่อให้ test ถูก typecheck
- `docs/08` §4: เพิ่มขั้น test ของ packages ให้ตรงกับ `ci.yml`

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 6 บวกสองไฟล์ข้างบนและไฟล์แผนนี้

**ผลตรวจ**

| การตรวจ                                                | ผล                                                       |
| ------------------------------------------------------ | -------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                       | ผ่าน (dependency ใหม่มีแค่ vitest เวอร์ชันเดียวกับ service)      |
| `pnpm format`, `pnpm lint`                             | ผ่าน                                                      |
| `pnpm build:packages`, `pnpm typecheck`                | ผ่านทุก package และ service                                |
| `pnpm --filter "./packages/*" --if-present test`       | ผ่าน 46 test (`service-kit` ไม่มี script `test` จึงถูกข้าม)    |
| จำนวน endpoint / error code                            | 10 / 12 ตรงกับ `docs/04` §4 และ §7 (มี test คุม)            |
| ลองสร้าง OpenAPI 3.1 จาก schema ด้วย `@hono/zod-openapi` | ได้ครบ 10 path และ query/path parse ถูกต้อง (ไฟล์ทดลองลบแล้ว) |

**ตั้งค่าเองเพราะเป็นรายละเอียดเล็ก (ข้อ 5)** — ไม่เห็นด้วยแก้ได้ในบรรทัดเดียว

- `idempotencyKey` ใน deductions ต้องตรงกับ `quotationId` ใน body ไม่ใช่แค่ถูกรูปแบบ
- `partId` ซ้ำใน `items` ได้ ผู้ให้บริการต้องรวมจำนวนเอง
- `stock/check` นับ part ที่ไม่พบเป็น `available: 0`
- `visible` ไม่ส่ง = ทุกรูป และ ticket ที่ media ไม่รู้จักได้ `data: []`

**KumPong ตัดสินใจเพิ่มหลังจบแผน** (แก้ schema, test และเอกสารแล้ว รวมประโยคใน `docs/01` §2 ให้ตรงกัน)

- **N14:** `public/tickets/:token` มีเฉพาะเบอร์ที่ mask แล้ว (`customerPhone`) และทะเบียน/Serial 4 ตัวท้าย โดย mask ที่ repair; `devices/:id` และ `search` ส่งค่าดิบ
- **N15:** deductions ด้วย key ที่ release แล้วตอบ `200 {status: "RELEASED"}` ไม่ตัดซ้ำ และ repair อนุมัติเฉพาะเมื่อได้ `DEDUCTED`

**ต้องตอบใน Sprint 4 (พร้อม Q1 ใน `docs/04` §9):** ถ้า repair ได้ `RELEASED` ขณะใบยังเป็น `APPROVING` ใบควรไปสถานะใด ไม่งั้น reconciler จะเรียกซ้ำไม่จบ

**ยังไม่ได้ตรวจ:** ขั้นใหม่ใน `ci.yml` บน GitHub จริง (ดูผลใน PR) และการยืนยันจาก Bon กับพี่นอร์ท ซึ่งต้องได้ก่อน merge
