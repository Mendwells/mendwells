---

id: PLAN-007
title: ความพร้อมก่อนทีมเริ่ม Sprint 1 (web strict, web ใช้ contracts ได้จริง, คู่มือ DB/migration, ตรวจ clone ใหม่, เก็บตกเอกสาร)
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0010]
depends_on: [PLAN-004, PLAN-005]
---

# PLAN-007 · ความพร้อมก่อนทีมเริ่ม Sprint 1

## 1. เป้าหมาย

ตรวจและเก็บตกทุกอย่างที่อาจทำให้ Bon หรือ P'North ติดตั้งแล้วเขียนต่อไม่ได้ **โดยไม่ต้องมาถาม KumPong** เน้น 3 จุด: (1) web ใช้ `@mendwell/contracts` ได้จริงและเปิด `strict`, (2) Bon มีวิธีเพิ่มตารางและ migration ที่ทดลองแล้วว่าใช้ได้, (3) คนที่ clone repo ใหม่ทำตาม `docs/11` ได้จนรัน `pnpm dev` ผ่าน

ถ้าตรวจแล้วเจอปัญหา: แก้เฉพาะที่อยู่ในขอบเขตข้อ 3 ส่วนที่เหลือ **รายงานตรงๆ** ห้ามเขียนว่าผ่านโดยไม่ได้ตรวจ

## 2. การตัดสินใจและข้อยกเว้น (KumPong ต้องอ่านก่อนอนุมัติ)

**ข้อยกเว้นของกติกา "KumPong เขียนโค้ดเอง":** ใช้เฉพาะไฟล์ตามข้อ 6

**ข้อเสนอที่ใช้ (เปลี่ยนได้ก่อนอนุมัติ)**

| เรื่อง                   | ข้อเสนอ                                                                                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| N13 web strict         | เปิด `"strict": true` ใน `apps/web/tsconfig.json` ตอนที่ web ยังเกือบว่าง (docs/01 และ badge ใน README บอกว่า strict อยู่แล้ว)                                 |
| rate limit ของ gateway | ใส่ใน Sprint ที่ทำ public portal (ที่มี `RATE_LIMITED` ให้ใช้จริง) ตาม `docs/06` ไม่ทำใน Sprint 0–1; ให้ Executor ดู `docs/06` แล้วเลือก Sprint ที่ตรงที่สุดและบอกเหตุผล |
| N12 ที่เหลือ              | แก้เลขหัวข้อในคอมเมนต์ของ `packages/contracts/src/ticket-transitions.ts` บรรทัดแรก (§3 → §6)                                                              |

## 3. ขอบเขต

**ทำ**

1. N13: เปิด strict ใน web
2. พิสูจน์ว่า web import ค่าและ type จาก `@mendwell/contracts` แล้ว `pnpm build` และ `next dev` ผ่าน (ทำแบบชั่วคราวแล้วย้อนกลับ ดูข้อ 4.2)
3. เพิ่ม `docs/02` §5.2 "เพิ่มตารางและ migration ใน service" ที่ **ทดลองรันจริงแล้ว**
4. ตรวจ `docs/11-onboarding.md` กับ clone ใหม่แล้วแก้ที่ไม่จริง
5. เก็บตกเอกสาร: rate limit ใน `docs/06`, N12, สถานะใน guide §13 และ Issue

**ไม่ทำ:** โค้ดของ service ใดๆ, `modules/`, schema ใน contracts, `ci.yml`, UI kit (S0-12 ของ P'North), ตาราง/migration จริงของ service ใดก็ตาม (ห้ามคอมมิต), การตั้ง GitHub (Issue, ทีม, invitation เป็นงานของ KumPong)

## 4. ขั้นตอน (checklist)

อ่านก่อน: `docs/02` §5 §8, `docs/03`, `docs/07` §1, `docs/11`, `docs/06`, ADR-0010, `apps/web/{package.json,tsconfig.json,next.config.ts}`, `services/customer/{package.json,drizzle.config.ts,src/db/*,tests}`, `package.json` ราก (script `db:*`), `docker/postgres/init.sql`

- [x] 1. **N13:** แก้ `apps/web/tsconfig.json` เป็น `"strict": true` แล้ว `pnpm --filter @mendwell/web typecheck` และ `build` ถ้ามี type error ในไฟล์ที่ Next สร้างให้ (หน้าเริ่มต้น) แก้เฉพาะ type-only ในไฟล์เหล่านั้นให้น้อยที่สุด ถ้ามีมากกว่าเล็กน้อยให้หยุดและรายงาน
- [x] 2. **web ใช้ contracts ได้จริง:** ชั่วคราว เพิ่มไฟล์ใน `apps/web/src/` ที่ import ทั้งค่า (เช่น schema ที่ parse ข้อมูลตัวอย่าง) และ type จาก `@mendwell/contracts` แล้วรัน `pnpm build:packages`, `pnpm --filter @mendwell/web build` และ `next dev` ตรวจว่า import ทำงานทั้งฝั่ง server และ client component **แล้วลบไฟล์ชั่วคราวทิ้งให้หมด** (ตรวจด้วย `git status`) ถ้าต้องแก้ `next.config.ts` (เช่น `transpilePackages`) ให้แก้แค่เท่าที่จำเป็นและเก็บไว้ จดผลลงหนึ่งประโยคใน `docs/02` §8 ว่า web import contracts ได้และต้องรัน `pnpm build:packages` ก่อนเมื่อไร
- [x] 3. **คู่มือ DB (`docs/02` §5.2):** ทดลองใน service `customer` แบบชั่วคราว: เพิ่มตารางทดสอบใน `src/db/schema.ts` → `pnpm --filter @mendwell/customer db:generate` → `db:migrate` กับ database dev จริง → เขียน/รัน test ที่ใช้ `_test` database ตามที่ `docs/07` และ `docker/postgres/init.sql` กำหนด → ตรวจว่าขั้น CI (ที่ใช้ `drizzle/` เป็นเงื่อนไขของ `db:migrate`) จะทำงานถูก จากนั้น **ย้อนกลับทั้งหมด** (ลบตาราง/ไฟล์ migration/แถวใน database ที่สร้าง และ `git status` ต้องสะอาด) แล้วเขียนคู่มือจากสิ่งที่รันจริง: ลำดับคำสั่ง, ไฟล์ไหนต้องคอมมิต (`drizzle/`), วิธี seed (`db:seed`), วิธีทดสอบกับ `_test` database, กติกาไม่มี foreign key ข้าม service (ADR-0010) และสิ่งที่ผิดบ่อย **ห้ามใส่ขั้นตอนที่ไม่ได้รันจริง** ถ้ารันไม่ได้ (เช่นไม่มี Docker/Postgres) ให้เขียนเฉพาะที่ตรวจจากโค้ดและเอกสารได้ และติดป้าย "ยังไม่ได้ทดลองรัน"
- [x] 4. **ตรวจ `docs/11` กับ clone ใหม่:** ใน clone ใหม่ของ repo (โฟลเดอร์ชั่วคราวนอก working tree) ทำตาม `docs/11` ทีละขั้นตามที่เขียน: `pnpm install --frozen-lockfile`, `pnpm setup:env`, `pnpm db:up`, `pnpm dev` แล้ว `curl` `/health` ทั้ง 6 พอร์ต และ `http://localhost:3000/api/v1/health/all` (เลี่ยงพอร์ตชนกับ `pnpm dev` ของ KumPong ที่เปิดอยู่ ถ้าชนให้เลื่อนพอร์ตและรายงาน) ขั้นตอนไหนไม่ตรงกับความจริง แก้ใน `docs/11` และถ้า Docker ใช้ไม่ได้ให้บอกตรงๆ ว่าตรวจขั้นไหนไม่ได้ ปิด process และลบ clone ชั่วคราวทุกอย่างเมื่อเสร็จ
- [x] 5. **เก็บตกเอกสาร:** (ก) `docs/06` เพิ่ม rate limit ของ gateway ใน Sprint ตามข้อ 2 (ข) แก้คอมเมนต์ใน `ticket-transitions.ts` บรรทัดแรก (ค) guide §13: ทำเครื่องหมาย N12, N13 ว่าเสร็จ และเพิ่มข้อสังเกตใหม่ที่เจอระหว่างทำต่อจากเลขสุดท้าย (ง) ถ้า `docs/sprints/sprint-0-1-issues.md` มีข้อมูลที่ล้าสมัยจาก PLAN-004 ถึง 006 ให้แก้ให้ตรง
- [x] 6. `pnpm format`, `pnpm lint`, `pnpm build:packages`, `pnpm typecheck`, `pnpm test` ให้ผ่านทั้งหมด และตรวจลิงก์ relative ใน docs ที่แก้

## 5. เกณฑ์ที่ทำให้ "ทีมเริ่มได้เลย" (ตอบในรายงานผลทีละข้อ ใช่/ไม่/ตรวจไม่ได้ พร้อมหลักฐาน)

1. คน clone ใหม่ทำตาม `docs/11` จนเห็น `/api/v1/health/all` เป็น ok ได้
2. คนเขียน service เพิ่ม route ได้โดยไม่ต้องแก้ `service-kit` (`docs/02` §5.1)
3. คนเขียน service เพิ่มตารางและ migration ได้ตาม `docs/02` §5.2
4. web import ค่าและ type จาก `@mendwell/contracts` ได้ (`strict: true`)
5. คนใช้ API ของ gateway ผ่านพอร์ต 3000 ได้ โดยใช้ login ชั่วคราว
6. สิ่งที่ยังบล็อกอยู่ (ถ้ามี) เป็นงานของใครและอยู่ Issue ไหน

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                                                      | สร้าง/แก้                      | หมายเหตุ                     |
| ------------------------------------------------------------------------ | ---------------------------- | --------------------------- |
| `apps/web/tsconfig.json`                                                 | แก้                           | `strict: true`              |
| `apps/web/next.config.ts`                                                | แก้ (ถ้าจำเป็น)                 | เฉพาะที่ข้อ 4.2 บังคับ           |
| `apps/web/src/**`                                                        | แก้ (เฉพาะ type-only ตาม 4.1) | ไฟล์ชั่วคราวของข้อ 4.2 ต้องไม่ค้าง |
| `packages/contracts/src/ticket-transitions.ts`                           | แก้                           | คอมเมนต์บรรทัดแรกเท่านั้น        |
| `docs/02-architecture.md`, `docs/06-roadmap.md`, `docs/11-onboarding.md` | แก้                           | ข้อ 4.2–4.5                  |
| `docs/sprints/sprint-0-guide.md`, `docs/sprints/sprint-0-1-issues.md`    | แก้                           | สถานะและข้อสังเกต             |

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm build:packages`, `pnpm typecheck`, `pnpm lint`, `pnpm test` ผ่านทั้งหมด
- [x] ตอบเกณฑ์ข้อ 5 ครบทุกข้อพร้อมหลักฐาน และข้อที่ตรวจไม่ได้ระบุเหตุผล
- [x] `docs/02` §5.2 ทุกคำสั่งมีเครื่องหมายว่าทดลองรันแล้วหรือยัง
- [x] ไม่มีไฟล์ทดลองค้าง: ไม่มีตาราง/migration/ไฟล์ชั่วคราว, `git status` มีแต่ไฟล์ในตารางข้อ 6 กับไฟล์แผนนี้ ไม่มี `TODO.local.md`
- [x] process และโฟลเดอร์ชั่วคราวที่เปิดเองถูกปิด/ลบหมด (ไม่ปิด `pnpm dev` ของ KumPong)

## 8. ข้อห้าม

- ห้ามแก้ `modules/`, `packages/service-kit`, schema ใน `packages/contracts` (นอกจากคอมเมนต์ข้อ 4.5ข), `ci.yml` และ workflow อื่น, `.env*`, `TODO.local.md`
- ห้ามคอมมิตตาราง migration หรือข้อมูลทดสอบของ service ใดๆ
- ห้ามรัน `gh` ที่เขียนข้อมูล, ห้าม commit/push
- ห้ามหยุด process ที่ตัวเองไม่ได้เปิด (รวมถึง `pnpm dev` ของ KumPong และ container Postgres ที่ใช้อยู่ — ห้าม `docker compose down` หรือ `stop postgres`)

## 9. ความเสี่ยง / คำถามค้าง

- ข้อ 4.3 และ 4.4 ต้องใช้ Postgres และ Docker ในเครื่อง ถ้าไม่มี ผลที่ได้จะเป็นเอกสารที่ติดป้าย "ยังไม่ได้ทดลองรัน" ซึ่ง KumPong ควรให้ Bon ลองตามจริงก่อนถือว่าผ่าน
- การทดลองในข้อ 4.3 ใช้ database dev ที่ KumPong ใช้อยู่ ต้องย้อนกลับให้หมดและห้ามแตะข้อมูลที่ไม่ใช่ของตัวเอง ให้ใช้ชื่อตารางชั่วคราวที่ไม่ชนกับ `docs/03`
- ไม่ครอบคลุม S0-12 (UI kit) ซึ่งเป็นงานของ P'North

---

## รายงานผล

ทำโดย claude-opus-5-5 เมื่อ 2026-12-15 บน branch `chore/m0-readiness` (แตกจาก `main` ที่ `adb35a3`) ยังไม่ commit KumPong อนุมัติโดยสั่งให้ทำในแชต แล้ว Executor เป็นผู้เปลี่ยน `status` ให้

### เกณฑ์ "ทีมเริ่มได้เลย" (ข้อ 5)

| #   | ผล                | หลักฐาน                                                                                                                                                                     |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | ใช่                | clone จาก GitHub แล้วทำตาม 11 §4: `install --frozen-lockfile`, `setup:env` (7 ไฟล์), `db:up` (10 database), `dev` → `/health` ครบ 6 ตัว และ `/api/v1/health/all` ตอบ 200 `ok` |
| 2   | ใช่                | ตัวอย่างใน 02 §5.1 คือ `recipe.test.ts` ซึ่งผ่าน ไม่ได้ลองเพิ่ม route ใน service จริงรอบนี้                                                                                             |
| 3   | ใช่                | เพิ่มตาราง → generate → migrate → test → seed → แก้ตารางครั้งที่สอง ผ่านหมด และจำลองขั้นตอน test ของ CI ทั้ง 6 service ผ่าน                                                             |
| 4   | ใช่                | `strict: true` ไม่มี type error; หน้าเว็บทดลอง parse ข้อมูลด้วย schema ได้ทั้ง Server และ Client Component ใน `next dev` และ `next start` (ตรวจในเบราว์เซอร์) ไม่ต้องแก้ `next.config.ts` |
| 5   | ใช่                | ผ่านพอร์ตของ web: login 200 พร้อม cookie, `/auth/me` 200, ไม่มี cookie 401, logout 204                                                                                          |
| 6   | ไม่มีอะไรบล็อกการเริ่ม | งานหน้าจอ (S1-10, S1-11, S1-13) รอ S0-12 ของพี่นอร์ท; ส่วน S1-06, S1-07 ของ Bon และ S1-12 ของพี่นอร์ทเริ่มได้เลย                                                                      |

### สิ่งที่เจอและแก้แล้ว

- 11 §4 ให้ใช้ `db:push` แต่ถ้าใช้แล้ว `db:migrate` ครั้งถัดไปล้ม → เปลี่ยนเป็น `db:migrate` ต่อ service (N43)
- `pgEnum(..., Schema.options)` ไม่ผ่าน typecheck ต้องใช้ `.enum` → เขียนไว้ใน 02 §5.2
- `pnpm db:migrate` จากรากล้มเมื่อบาง service ยังไม่มี migration และ `pnpm db:generate` จากรากสร้าง `drizzle/` เปล่าให้ทุก service → เขียนเตือนใน 02 §5.2
- typecheck และ test ล้มถ้ายังไม่ได้ build packages → เพิ่มใน 11 §6 และ §7
- rate limit ลงไว้ที่ Sprint 4 เพราะเป็น sprint แรกที่มี `/public/*` และต้องเสร็จก่อน deploy ระหว่าง Sprint 1–3 login จึงยังไม่จำกัดจำนวนครั้ง

### ต่างจากที่แผนเขียน

- ทดลองข้อ 4.2 และ 4.3 ใน clone กับ Postgres container แยก (พอร์ต 5433, project `mendwell-fresh`) แทน repo และ database dev ของ KumPong จึงไม่มีอะไรต้องย้อนกลับใน repo
- เลื่อนพอร์ตของ clone เป็น 4000–4105 เพราะ `pnpm dev` ของ KumPong เปิดอยู่

### ผลตรวจ

`format`, `lint`, `build:packages`, `typecheck` ผ่าน · `test` ผ่าน 286 ข้อ · ลิงก์ relative ใน docs ที่แก้ 139 ลิงก์ไม่มีเสีย · ลบ clone, container, volume และ process ทดลองแล้ว โดย `pnpm dev` และ Postgres ของ KumPong ยังทำงาน

### ตรวจไม่ได้

- เครื่องที่ยังไม่มีเครื่องมือเลย (11 §2–3), การรับคำเชิญ, การ push ด้วยบัญชีของ Bon และพี่นอร์ท และเครื่องที่ไม่ใช่ Windows
- `pnpm install` ใช้ cache ในเครื่องนี้ จึงไม่ได้พิสูจน์การดาวน์โหลดครั้งแรก

### แก้เพิ่มนอกข้อ 6

- `README.md` เลิกแนะนำ `pnpm db:push` (N44) ตามที่ KumPong สั่งในแชตหลังอ่านรายงาน
