# 10 · ตั้งค่า GitHub Organization และขึ้น Repo

> ⚠️ **GitHub ไม่เปิดให้สร้าง Organization ผ่าน API/CLI** (สร้างได้เฉพาะผ่านหน้าเว็บ) — ขั้นตอนที่ 1–3 ต้องทำเองในเบราว์เซอร์ ที่เหลือใช้คำสั่งได้

ข้อมูลตอนเขียน: KumPong เป็น Owner ของ org อื่นอยู่แล้ว (เช่น `just-chills`, `Scramble-Quest`) — แนะนำสร้าง org **ใหม่** ให้โปรเจคนี้โดยเฉพาะ เพื่อให้ Bon และพี่นอร์ทเห็นเฉพาะงานนี้ และพอร์ตดูเป็นระเบียบ

## 1. สร้าง Organization

1. github.com → รูปโปรไฟล์ → **Your organizations** → **New organization** → แพลน **Free**
2. ตั้งชื่อ (ต้องไม่ซ้ำทั้ง GitHub) — ชื่อที่ตั้งจริงคือ **`Mendwells`** ชื่อนี้อยู่ใน URL ของ repo (`github.com/Mendwells/mendwells`) และ GHCR image ซึ่งต้องเป็นตัวพิมพ์เล็กล้วน (`ghcr.io/mendwells/mendwells/<service>`)
3. Contact email: อีเมลของ KumPong · "This organization belongs to: **My personal account**"
4. ข้ามขั้นตอนเชิญสมาชิกไปก่อนก็ได้ (ทำในข้อ 2)

## 2. เชิญสมาชิก

Org → **People** → **Invite member**

| ผู้ใช้       | Role ใน Org |
| --------- | ----------- |
| `KumPong` | Owner       |
| `qonnow`  | Member      |
| `SaBo4K`  | Member      |

แล้วสร้าง Team `developers` (ใส่ทั้งสามคน) ไว้ใช้กำหนดสิทธิ์ repo ทีเดียว

## 3. ตั้งรูปโปรไฟล์ Org

Org → **Settings** → **Profile** → Upload new picture → เลือก `assets/brand/org-avatar.png` (500×500)  
เพิ่ม Description: "Repair shop management system — ticket tracking, quotation approval, parts inventory"

## 4. สร้าง Repo `mendwells`

| ตัวเลือก                        | ค่า              | เหตุผล                                                                                        |
| ----------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| Visibility                    | **Public**      | เป็นพอร์ต + บน Free plan **branch protection/ruleset ของ private repo ใช้ไม่ได้** (ต้องแพลนเสียเงิน) |
| README / .gitignore / license | **ไม่ติ๊กอะไรเลย** | มีในโปรเจคแล้ว ไม่งั้น push ครั้งแรกจะชนกัน                                                          |
| Default branch                | `main`          |                                                                                              |

> ถ้าอยากเปิด public ทีหลังจบโปรเจค ให้แน่ใจก่อนว่าไม่มี secret/ข้อมูลจริงใน history

## 5. Push ครั้งแรก (ในเครื่อง KumPong)

```bash
cd mendwell                       # โฟลเดอร์ที่แตก zip ออกมา
pnpm install                     # ตรวจว่ารันได้ก่อน
git init -b main
git add .
git commit -m "chore: bootstrap repository structure and docs"
git remote add origin https://github.com/Mendwells/mendwells.git
git push -u origin main
```

> `.gitignore` กัน `TODO.local.md` และ `.env` ไว้แล้ว — ตรวจด้วย `git status` ก่อน commit ว่าไม่มีไฟล์ `.env` หลุดเข้ามา

## 6. ตั้งค่า Repo (Settings)

**General**

- Pull Requests: เปิด **Allow squash merging** อย่างเดียว (ปิด merge commit/rebase), **Automatically delete head branches**
- Default commit message สำหรับ squash: **Pull request title and description**

**Collaborators and teams** → เพิ่ม Team `developers` เป็น **Write**

**Rules → Rulesets → New branch ruleset** (ชื่อ `protect-main`, target `main`, Enforcement **Active**) — รายละเอียดกฎดู [08 §6](08-cicd-and-git-workflow.md)

> Required status checks เลือกได้เฉพาะหลังจาก workflow รันสำเร็จอย่างน้อย 1 ครั้ง → เปิด PR ทดสอบแรกก่อน แล้วค่อยกลับมาเพิ่ม check `quality`, `docker-build`, `compose-validate`, `PR title`

#### ค่าที่ตั้งจริง

| รายการ                 | ค่า                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Org / Repo             | `Mendwells` / `mendwells` (public)                                                         |
| Ruleset                | `protect-main`                                                                             |
| Bypass                 | Repository admin เฉพาะผ่าน pull request (เงื่อนไขการใช้ดู [08 §3](08-cicd-and-git-workflow.md)) |
| วิธี merge               | Squash อย่างเดียว                                                                            |
| Required status checks | `quality`, `docker-build`, `compose-validate`, `PR title`                                  |

**Code security**: เปิด Dependabot alerts + Dependabot security updates · เปิด Secret scanning (ถ้ามี)

**Actions → General**: Workflow permissions = _Read repository contents_ (workflow ที่ต้องเขียน เช่น `cd.yml` ขอ permission เองในไฟล์แล้ว)

## 7. Labels, Issues, Project Board

1. Labels ตาม [05 §7](05-team-and-ownership.md) — สร้างพร้อม Milestone ในข้อ 2 ได้ด้วย [`scripts/gh-bootstrap.sh`](../scripts/gh-bootstrap.sh) (วิธีใช้อยู่หัวไฟล์)
2. Milestones: `Sprint 0` … `Sprint 6`
3. Projects → New project (Board) → คอลัมน์ `Backlog` / `Ready` / `In progress` / `In review` / `Done`
4. เปิด Issue จาก [06-roadmap.md](06-roadmap.md) — เปิดครบทุก sprint แล้ว (#15–#90) รายการอยู่ใน [Sprint 0–1](sprints/sprint-0-1-issues.md) และ [Sprint 2–6](sprints/sprint-2-6-issues.md)

## 8. หลัง push ครั้งแรก

- [ ] เปิด PR ทดสอบเล็กๆ (เช่นแก้ typo ใน README) → ดู CI รัน → เพิ่ม required checks
- [ ] ให้ Bon และพี่นอร์ททำตาม [11-onboarding.md](11-onboarding.md): clone + `pnpm install` + `pnpm db:up` ให้ได้ (จบ M0)
- [x] ใส่ CI badge ใน README (`https://github.com/Mendwells/mendwells/actions/workflows/ci.yml/badge.svg?branch=main`)
- [ ] หลังจากนั้นบอกผมเพื่อทำไฟล์ TODO ส่วนตัวของ KumPong (ตามที่ตกลงกันว่าทำหลังขึ้น git เรียบร้อย)
