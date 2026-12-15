---

id: PLAN-001
title: เก็บงานเอกสารหลังตั้ง repo จริง (URL, badge, onboarding, Issue ของ Sprint 0–1)
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: claude-sonnet-5-5
executor: claude-opus-5-5
owner: KumPong
related: [ADR-0009, ADR-0010]
---

# PLAN-001 · เก็บงานเอกสารหลังตั้ง repo จริง

## 1. เป้าหมาย

ทำให้เอกสารตรงกับ repo ที่ตั้งจริงแล้ว (`Mendwells/mendwells`) และเตรียมของให้ทีมเริ่ม Sprint 0 ได้ทันที: แก้ URL/badge, เขียนคู่มือเริ่มงานสำหรับ Bon กับพี่นอร์ท, และเตรียมรายการ Issue + สคริปต์สร้าง Label/Milestone (เตรียมไว้เฉยๆ ไม่รัน)

## 2. บริบทและการตัดสินใจ

- Org จริงคือ `Mendwells` และ repo ชื่อ `mendwells` (public) ทำให้ placeholder `<org>/mendwell` ใน README/docs ไม่ตรง
- ค่าที่ตั้งจริงต่างจาก docs เดิมเล็กน้อย: CI ลดเหลือ job `quality` (รวม lint/build/typecheck/test) + `changes` + `docker-build` + `compose-validate`; ruleset `protect-main` ตั้งแล้ว โดยมี bypass ของ Repository admin (เฉพาะ pull request) และ merge ได้แบบ Squash อย่างเดียว; GHCR image อยู่ที่ `ghcr.io/mendwells/mendwells/<service>`
- **การสร้าง Issue/Label บน GitHub เป็นการกระทำภายนอก** จึงให้ Executor เตรียมเป็นไฟล์เท่านั้น ให้คนรันเอง

## 3. ขอบเขต

**ทำ:** แก้ README/docs, เพิ่ม `docs/11-onboarding.md`, เพิ่ม `docs/sprints/sprint-0-1-issues.md`, เพิ่ม `scripts/gh-bootstrap.sh`
**ไม่ทำ:** ไม่รัน `gh` หรือสร้าง Issue/Label จริง, ไม่แก้โค้ดแอป, ไม่แตะ `.github/workflows`, ไม่ commit/push

## 4. ขั้นตอน (checklist)

- [x] 1. `README.md`: เปลี่ยน `https://github.com/<org>/mendwell.git` เป็น `https://github.com/Mendwells/mendwells.git` และ `cd mendwell` เป็น `cd mendwells` ในส่วน Getting started
- [x] 2. `README.md`: เพิ่ม CI badge แทนคอมเมนต์ `<!-- CI badge ... -->` (`https://github.com/Mendwells/mendwells/actions/workflows/ci.yml/badge.svg?branch=main` ลิงก์ไป `.../actions/workflows/ci.yml`)
- [x] 3. `docs/08-cicd-and-git-workflow.md`: เปลี่ยน `ghcr.io/<org>/<repo>/<service>` เป็น `ghcr.io/mendwells/mendwells/<service>` (ตัวอย่าง) และเพิ่มหมายเหตุสั้นๆ ใน §3 ว่า approval เมื่อเป็น PR ของ KumPong ให้ใช้ bypass ของ admin จนกว่าเพื่อนจะเข้าทีมครบ
- [x] 4. `docs/10-github-org-setup.md`: อัปเดตตัวอย่างชื่อ org/repo เป็นค่าจริง (`Mendwells` / `mendwells`) และบันทึกค่าที่ตั้งจริงของ ruleset (bypass: Repository admin เฉพาะ PR, Squash only, required checks 4 ตัว: `quality`, `docker-build`, `compose-validate`, `PR title`) ไว้ท้ายหัวข้อ §6 เป็นตาราง "ค่าที่ตั้งจริง"
- [x] 5. เขียน `docs/11-onboarding.md` (ภาษาไทย) สำหรับ Bon และพี่นอร์ท: รับ invitation, ติดตั้ง Node/pnpm/Docker, clone `Mendwells/mendwells`, `pnpm install`, `pnpm setup:env`, `pnpm db:up`, `pnpm dev`, ตั้ง `git config user.name/email`, แตก branch ตามกติกา `<type>/<issue>-<desc>`, **รัน `pnpm format` ก่อน commit ทุกครั้ง** (CI จะแดงถ้าไม่ format), เปิด PR ชื่อแบบ Conventional Commits, ขอบเขตงานของแต่ละคนอ้าง docs/05, วิธีขอความช่วยเหลือ; ใส่ปัญหาที่เจอบ่อยบน Windows (เช่น `biome not recognized` = ยังไม่ได้ `pnpm install`)
- [x] 6. เพิ่มลิงก์ `docs/11-onboarding.md` ใน README (ตารางเอกสาร) และ `CONTRIBUTING.md`
- [x] 7. เขียน `docs/sprints/sprint-0-1-issues.md`: รายการ Issue ที่พร้อม copy ลง GitHub ของ Sprint 0 และ Sprint 1 ตาม `docs/06-roadmap.md` และงานของแต่ละคนใน `docs/05` — แต่ละ Issue มี: ชื่อ (รูปแบบ Conventional Commits), labels (`type:*`, `svc:*`, `priority:*`, `sprint:*`), owner, คำอธิบาย 1–3 บรรทัด, Acceptance (ติ๊กได้) และขึ้นกับ Issue ไหน (ถ้ามี) — ต้องมี Issue "ล็อกสัญญา internal API ใน `packages/contracts`" ตั้ง `priority:must` ให้ KumPong ทำก่อนเพื่อนเริ่ม
- [x] 8. เขียน `scripts/gh-bootstrap.sh` (bash): ใช้ `gh label create` สร้างชุด label ตาม `docs/05 §7` และ `gh api` สร้าง Milestone `Sprint 0` … `Sprint 6` โดยตรวจว่ามีอยู่แล้วให้ข้าม (idempotent), รับ `REPO` จากตัวแปร (ค่าเริ่มต้น `Mendwells/mendwells`), **ไม่รันเองอัตโนมัติ** และมีคอมเมนต์หัวไฟล์อธิบายวิธีใช้ (`gh auth login` ก่อน) ตั้ง `chmod +x`
- [x] 9. รัน `pnpm format` แล้ว `pnpm lint` ต้องผ่าน (Biome จัดรูปตาราง markdown); ตรวจลิงก์ relative ในไฟล์ที่แก้ว่าไม่มีลิงก์เสีย

## 5. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                                 | สร้าง/แก้ | หมายเหตุ                        |
| ----------------------------------- | ------- | ------------------------------ |
| `README.md`                         | แก้      | URL, badge, ลิงก์ onboarding     |
| `CONTRIBUTING.md`                   | แก้      | ลิงก์ onboarding                 |
| `docs/08-cicd-and-git-workflow.md`  | แก้      | ghcr path, หมายเหตุ bypass      |
| `docs/10-github-org-setup.md`       | แก้      | ค่าจริงของ org/repo/ruleset      |
| `docs/11-onboarding.md`             | สร้าง    | คู่มือเริ่มงานของสมาชิกใหม่           |
| `docs/sprints/sprint-0-1-issues.md` | สร้าง    | draft Issue ของ Sprint 0–1     |
| `scripts/gh-bootstrap.sh`           | สร้าง    | สคริปต์ label/milestone (ไม่ถูกรัน) |

## 6. เกณฑ์ผ่าน (Acceptance)

- [x] `grep -rn "<org>" README.md docs CONTRIBUTING.md` ไม่เหลือ placeholder ของ URL repo (คำว่า `<org>` ในข้อความอธิบายทั่วไปของ docs/10 ที่ยังจำเป็นให้คงไว้ได้ แต่ต้องไม่ใช่ URL ที่ใช้งานจริง)
- [x] README มี badge ที่ชี้ไปที่ workflow `ci.yml` ของ `Mendwells/mendwells`
- [x] `docs/11-onboarding.md` ทำตามจากบนลงล่างได้โดยไม่ต้องถามใคร และบอกให้รัน `pnpm format` ก่อน commit
- [x] `docs/sprints/sprint-0-1-issues.md` ครอบคลุมงานของ Sprint 0 และ 1 ใน docs/06 ของทั้ง 3 คน และมี Issue ล็อกสัญญา internal API
- [x] `bash -n scripts/gh-bootstrap.sh` ผ่าน และสคริปต์ไม่รันคำสั่งใดตอนถูก source/อ่าน
- [x] `pnpm format` แล้ว `pnpm lint` ผ่าน, ไม่มีลิงก์ relative เสีย, `git status` ไม่มีไฟล์นอกตารางข้อ 5 และไม่มี `TODO.local.md`

## 7. ข้อห้าม

- ห้ามเขียน/แก้โค้ดใน `apps/*/src`, `services/*/src`, `packages/*/src`, tests (ตาม `CLAUDE.md`)
- ห้ามรันคำสั่ง `gh` ที่เขียน/เปลี่ยนข้อมูลบน GitHub (สร้าง Issue/Label/Milestone, ตั้งค่า repo)
- ห้ามแตะ `.github/workflows/*`, `TODO.local.md`, ไฟล์ `.env*`
- ห้ามใส่ secret หรือข้อมูลส่วนตัวของสมาชิก (เช่น อีเมล/รหัสนักศึกษา) ในเอกสาร
- ห้าม commit/push (คนตรวจ `git diff` แล้วเปิด PR เอง; `main` ถูก protect)

## 8. ความเสี่ยง / คำถามค้าง

- ชื่อ repo เป็น `mendwells` ส่วนชื่อโปรเจคเป็น Mendwell — ถ้าภายหลังเปลี่ยนชื่อ repo เป็น `mendwell` ต้องแก้ URL ชุดนี้อีกรอบ (GitHub redirect ให้ แต่ควรแก้ให้ตรง)
- ลำดับ Issue ใน Sprint 1 อาจต้องปรับตามจำนวนเวลาจริงของทีม — Executor ไม่ต้องเดา ให้ใช้ลำดับตาม `docs/06`

---

## รายงานผล

ทำครบทั้ง 9 ข้อ บน branch `docs/post-setup-docs` (แตกจาก `origin/main`) — ไม่ได้ commit, push หรือรัน `gh` กับ GitHub

**สิ่งที่ KumPong อนุมัติเพิ่มก่อนเริ่ม**

- เพิ่ม `docs/05-team-and-ownership.md` เข้าขอบเขต เพื่อให้ข้อยกเว้นเรื่อง bypass ตรงกันทั้ง `docs/05`, `docs/08` (§3, §6) และ `CONTRIBUTING.md`
- `docs/11` บอกผลที่ควรเห็นแยกเป็นก่อนและหลังจบ Sprint 0 เพราะ service ยังเป็น stub
- แก้ `docs/10` §7 ที่อ้าง label ผิดหัวข้อ (05 §6 → §7) และชี้ไปที่สคริปต์กับไฟล์ Issue
- ใส่งานตั้ง Org/Repo/ruleset ในรายการ Issue โดยระบุว่าเสร็จแล้ว (S0-01)

**ไฟล์ที่เปลี่ยน:** ตามตารางข้อ 5 บวก `docs/05-team-and-ownership.md` และไฟล์แผนนี้

**ผลตรวจ**

| การตรวจ                                | ผล                                                                    |
| -------------------------------------- | --------------------------------------------------------------------- |
| `pnpm format` แล้ว `pnpm lint`          | ผ่าน                                                                   |
| ลิงก์ relative ในไฟล์ที่แก้/สร้าง             | ไม่มีลิงก์เสีย                                                             |
| placeholder `<org>` ใน README/docs     | เหลือเฉพาะข้อความในไฟล์แผนนี้ ซึ่งอธิบายงาน ไม่ใช่ URL ที่ใช้จริง                   |
| `bash -n scripts/gh-bootstrap.sh`      | ผ่าน และ `source` แล้วไม่รันอะไร                                          |
| รันสคริปต์กับ `gh` จำลอง 2 รอบ             | รอบแรกสร้างเฉพาะที่ยังไม่มี รอบสองข้ามทั้งหมด                                  |
| ทำตาม `docs/11` ใน clone แยกบน Windows | `pnpm install`, `setup:env`, `dev:services`, `dev:web` ได้ผลตรงกับที่เขียน |

**ยังไม่ได้ตรวจ:** `pnpm db:up` (ไม่ได้เปิด container ในเครื่อง KumPong), สคริปต์กับ GitHub จริง และการแสดงผลของ badge บน GitHub

**ให้คนตัดสินใจ/ทำต่อ**

- เครื่อง Windows ไม่บันทึกสิทธิ์รันของไฟล์ ตอน commit ต้องใช้ `git add --chmod=+x scripts/gh-bootstrap.sh`
- `pnpm dev` สร้าง `apps/web/AGENTS.md` และแก้ `apps/web/next-env.d.ts` เอง (Next.js 16) — เตือนไว้ใน `docs/11` แล้ว แต่ทีมควรเลือกว่าจะ commit หรือปิดด้วย `agentRules: false`
- `docs/05` §4 พูดถึง login ปลอมใน Sprint 0 แต่ §5 และ `docs/06` ไม่ได้ลงไว้ จึงใส่เป็น Issue S0-09 (`priority:should`)
- rate limit ที่ gateway ([04 §8](../04-api-design.md)) ยังไม่ถูกจัดลง sprint ใดใน `docs/06` จึงไม่ได้ใส่ในรายการ Issue
- README (Engineering highlights), `docs/07` และ ADR-0001 เคยเขียนว่า CI ใช้ matrix ต่อ service ซึ่งไม่ตรงกับ `ci.yml` — แก้แล้วหลังจบแผน ตามที่ KumPong สั่งเพิ่ม
