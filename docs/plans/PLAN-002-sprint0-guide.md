---

id: PLAN-002
title: ปิดไฟล์ที่ Next สร้างเอง + เขียนคู่มือลงมือ Sprint 0 (ระดับไฟล์/ลำดับ/สเปค)
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0002, ADR-0009, ADR-0010, ADR-0004]
---

# PLAN-002 · เก็บ config ของ web และเขียนคู่มือลงมือ Sprint 0

## 1. เป้าหมาย

(ก) หยุดไม่ให้ `next dev` สร้าง/แก้ `apps/web/AGENTS.md` และ `next-env.d.ts` เองจนติด `git status` (ข) เขียน `docs/sprints/sprint-0-guide.md` ให้ KumPong ใช้เป็นแผนที่ลงมือเขียนโค้ด Sprint 0 เองทีละไฟล์ — **เป็นสเปคและลำดับงาน ไม่ใช่โค้ดที่เอาไปวางได้เลย**

## 2. บริบทและการตัดสินใจ

- `pnpm dev` บน Next 16 ขึ้นข้อความว่า Generated AGENTS.md และ upgrade instructions พร้อมบอกวิธีปิดด้วย `agentRules: false` และ `experimental.agentUpgrade: false` ซึ่งซ้ำซ้อนกับ `CLAUDE.md` ของเรา จึงปิด
- Sprint 0 มีงานโค้ดของ KumPong คือ S0-02…S0-09 ใน [`docs/sprints/sprint-0-1-issues.md`](../sprints/sprint-0-1-issues.md) ตอนนี้ทุกไฟล์เป็น stub (`export {}`) คู่มือนี้ให้ลำดับเขียน, หน้าที่ของแต่ละไฟล์, สัญญาของฟังก์ชัน (ชื่อ, พารามิเตอร์, ค่าที่คืน, กรณี error) และ test ที่ควรมี เพื่อให้ KumPong เขียนต่อได้โดยไม่ต้องไล่ docs 02/03/04 เอง
- ข้อมูลทั้งหมดต้องมาจากเอกสารที่มีอยู่ (02 §6, 04 §2–§5, 07, ADR-0009) — ถ้าเอกสารขัดกันหรือขาด **ให้หยุดและบันทึกไว้ในหัวข้อ "ข้อสังเกต" ของคู่มือ ห้ามเดา**

## 3. ขอบเขต

**ทำ:** แก้ `apps/web/next.config.ts` (เฉพาะ 2 ตัวเลือกที่ปิดฟีเจอร์), เขียนคู่มือ `docs/sprints/sprint-0-guide.md`, เพิ่มลิงก์คู่มือใน `docs/sprints/sprint-0-1-issues.md` และ `docs/11-onboarding.md`
**ไม่ทำ:** ไม่เขียนโค้ดใน `*/src` (รวมถึง rewrites ใน `next.config.ts` ที่เป็นงาน S0-07 ของ KumPong — คงคอมเมนต์ TODO เดิมไว้), ไม่รัน `gh`, ไม่ commit/push

## 4. ขั้นตอน (checklist)

- [x] 1. `apps/web/next.config.ts`: เพิ่ม `agentRules: false` และ `experimental: { agentUpgrade: false }` พร้อมคอมเมนต์ภาษาอังกฤษ 1 บรรทัดบอกเหตุผล แล้วรัน `pnpm --filter @mendwell/web typecheck` และ `pnpm --filter @mendwell/web build` — **ถ้า type ไม่รู้จักชื่อตัวเลือก ให้หยุดแล้วถาม** (ตรวจกับ type ของ `NextConfig` ใน `node_modules` ก่อน อย่าเดาชื่อ) คงคอมเมนต์ `TODO(KumPong): proxy /api/*` ไว้
- [x] 2. หลัง build/dev ตรวจว่า `git status` ไม่มี `apps/web/AGENTS.md` ใหม่ และ `apps/web/next-env.d.ts` ไม่ถูกแก้ (ถ้ายังถูกแก้ ให้รายงานในรายงานผล ไม่ต้องแก้เพิ่มเอง)
- [x] 3. เขียน `docs/sprints/sprint-0-guide.md` (ภาษาไทย ศัพท์เทคนิคอังกฤษ) ตามโครงในข้อ 5 ด้านล่าง
- [x] 4. เพิ่มลิงก์ไปคู่มือใน `docs/sprints/sprint-0-1-issues.md` (ส่วน "วิธีใช้") และ `docs/11-onboarding.md` (ส่วนอ่านต่อ)
- [x] 5. `pnpm format` แล้ว `pnpm lint`; ตรวจลิงก์ relative ไม่เสีย

## 5. โครงของ `docs/sprints/sprint-0-guide.md`

1. **วิธีใช้คู่มือนี้** — เป็นสเปค ไม่ใช่โค้ด; บล็อกโค้ดใช้บอก "รูปร่าง" ของ signature เท่านั้น ใส่ป้ายว่าเป็นตัวอย่างประกอบ
2. **ลำดับเขียน (dependency order)** — ตารางเรียง S0-02 → S0-03 → S0-04/S0-05 → S0-06 → S0-07 → S0-08/S0-09 พร้อมเวลาโดยประมาณต่อข้อ (ระบุว่าเป็นค่าประมาณ ไม่ใช่ข้อเท็จจริง) และไฟล์ที่ต้องแตะ
3. **ต่อ S0-xx หนึ่งหัวข้อ** แต่ละหัวข้อมี: ไฟล์ที่เขียน (path จริงใน repo), หน้าที่ของแต่ละไฟล์ 1–2 บรรทัด, **สัญญาของฟังก์ชันที่ต้องมี** (ชื่อ, input, output, error ที่ throw/คืน, ค่า default ที่มาจาก env), การตัดสินใจที่ต้องล็อกก่อนเขียน (เช่น claims ของ internal JWT: `iss`, `sub`, `role`, `rid`, อายุ 60 วินาที; รูปแบบ error envelope; ค่า timeout 3 วินาทีและ retry เฉพาะ GET/idempotent), **test ที่ควรเขียนคู่กัน** (อ้าง docs/07), และ "เสร็จเมื่อ…" ที่ตรวจได้ด้วยคำสั่ง
4. **S0-02 (สัญญา internal API)** — แจกแจงทุก endpoint ใน 04 §4: provider, path, method, body/query, response, error code ที่เป็นไปได้, idempotency; ระบุว่าไฟล์ schema ไหนใน `packages/contracts/src/schemas/` รับ schema ตัวไหน (ตามเจ้าของใน CODEOWNERS) และ error code ที่ต้องเพิ่มใน `error-codes.ts`
5. **Checklist ตรวจรับ M0** — คำสั่งที่รันได้จริงตามลำดับ: `pnpm setup:env`, `pnpm db:up`, `pnpm dev`, `curl` ไปที่ `/api/v1/health/all` ผ่านพอร์ต web และผ่าน gateway ตรงๆ, ผลที่ควรเห็น, วิธีทดสอบ service ล่ม (ปิด 1 service แล้ว `health/all` ต้องบอกชัดว่าตัวไหนล่ม ไม่ใช่ 500 ทั้งก้อน)
6. **กับดักที่น่าจะเจอ** — เฉพาะที่มีหลักฐานใน repo/เอกสาร เช่น `tsx watch --include` สำหรับ packages, ESM + Bundler resolution (ไม่ต้องใส่ `.js`), ต้อง build packages ก่อน dev, ปัญหา `.env` ไม่มี (ต้อง `pnpm setup:env`), การรัน Postgres บน Windows/Docker; **ห้ามใส่ข้อมูลที่ไม่มีที่มา**
7. **ข้อสังเกต/สิ่งที่เอกสารยังไม่ชัด** — รายการที่ Executor เจอว่าเอกสารขัดกัน/ขาด พร้อมชี้ไฟล์และบรรทัด และข้อเสนอ (ไม่ตัดสินใจแทน)

## 6. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                 | สร้าง/แก้ | หมายเหตุ                          |
| ----------------------------------- | ------- | -------------------------------- |
| `apps/web/next.config.ts`           | แก้      | เพิ่ม 2 ตัวเลือกปิด agent files เท่านั้น |
| `docs/sprints/sprint-0-guide.md`    | สร้าง    | คู่มือลงมือ                          |
| `docs/sprints/sprint-0-1-issues.md` | แก้      | เพิ่มลิงก์                           |
| `docs/11-onboarding.md`             | แก้      | เพิ่มลิงก์                           |

## 7. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm --filter @mendwell/web typecheck` และ build ผ่าน และ `next dev` ไม่พิมพ์ข้อความ Generated AGENTS.md (หรือรายงานตรงๆ ถ้าทำไม่ได้)
- [x] คู่มือครบทุกหัวข้อในข้อ 5 และครอบคลุม S0-02…S0-09 ทุกข้อ
- [x] ทุก signature/ชื่อ endpoint/ชื่อ env ในคู่มือตรงกับ docs 02/03/04 และ `.env.example` (ไล่ตรวจแล้ว ไม่เดา)
- [x] ไม่มีบล็อกโค้ดที่ยาวพอจะ copy ไปใช้เป็นการ implement (เช่น ฟังก์ชันที่มีตัวเนื้อหาครบ) — แสดงเฉพาะ signature/รูปร่างข้อมูล
- [x] `pnpm format` + `pnpm lint` ผ่าน, ลิงก์ไม่เสีย, `git status` มีแต่ไฟล์ในตารางข้อ 6 และไม่มี `TODO.local.md`

## 8. ข้อห้าม

- ห้ามเขียน/แก้โค้ดใน `apps/*/src`, `services/*/src`, `packages/*/src`, tests — แก้ได้เฉพาะ `apps/web/next.config.ts` ตามข้อ 4.1
- ห้ามแตะ `.github/workflows/*`, `TODO.local.md`, `.env*`
- ห้ามใส่ secret/ข้อมูลส่วนตัวในเอกสาร
- ห้ามรัน `gh` ที่เขียนข้อมูล, ห้าม commit/push

## 9. ความเสี่ยง / คำถามค้าง

- ชื่อตัวเลือก Next (`agentRules`, `experimental.agentUpgrade`) มาจากข้อความใน terminal ยังไม่ได้ตรวจกับ type จริง — ข้อ 4.1 บังคับให้ตรวจก่อน
- เวลาโดยประมาณในคู่มือเป็นการเดาขนาดงาน ไม่ผูกพัน

---

## รายงานผล

ทำครบทั้ง 5 ข้อ บน branch `docs/sprint-0-guide` (แตกจาก `origin/main`) — ไม่ได้ commit, push, รัน `gh` หรือแก้ไฟล์ใน `*/src`

**สิ่งที่ KumPong อนุมัติเพิ่มก่อนเริ่ม**

- `agentRules` และ `agentUpgrade` ไม่มีผลกับ `next-env.d.ts` ซึ่ง `next dev` และ `next build` เขียนคนละ path จึงเพิ่มไฟล์นี้ใน `.gitignore` และเลิก track (`git rm --cached`)
- แก้คำเตือนใน `docs/11` ที่ล้าสมัยจากการเปลี่ยนแปลงนี้
- เพิ่ม Spike เรื่อง Hono RPC ของ ADR-0002 ใน Issue S0-08 และในคู่มือ
- จุดที่เอกสารขาดหรือขัดกันบันทึกไว้ใน "ข้อสังเกต" แล้วเขียนส่วนอื่นต่อ

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 6 บวก `.gitignore`, `apps/web/next-env.d.ts` (เลิก track) และไฟล์แผนนี้

**ผลตรวจ**

| การตรวจ                                                       | ผล                                                          |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| ชื่อตัวเลือกเทียบกับ type ของ Next 16.5.1                           | มีทั้งสองตัวและรับค่า `false`                                     |
| web typecheck ใน clone ใหม่ ก่อน build, หลัง build และหลัง dev    | ผ่านทั้ง 3 ครั้ง                                                 |
| web build                                                     | ผ่าน                                                         |
| `next dev`                                                    | ไม่พิมพ์ Generated AGENTS.md, ไม่สร้างไฟล์ และ `git status` สะอาด |
| endpoint ใน 04 §4, env ใน `.env.example`, error code ใน 04 §7 | มีในคู่มือครบ                                                   |
| `pnpm format`, `pnpm lint`, ลิงก์ relative                      | ผ่าน ไม่มีลิงก์เสีย                                               |

**ยังไม่ได้ตรวจ:** Checklist M0 ในคู่มือ รันจริงยังไม่ได้เพราะ service ยังเป็น stub (ลองแยกแล้วเฉพาะว่า `tsx watch` ไม่เปิด process ที่ถูกปิดขึ้นมาเอง)

**ให้ KumPong ตัดสินใจต่อ:** ข้อสังเกต N1–N13 ในคู่มือ โดย N1–N5 ต้องตอบก่อนเริ่ม S0-02
