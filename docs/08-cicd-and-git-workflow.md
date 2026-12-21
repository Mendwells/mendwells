# 08 · CI/CD และ Git Workflow

## 1. Branching: GitHub Flow

- `main` = พร้อม deploy เสมอ, ได้รับโค้ดผ่าน PR เท่านั้น, **Squash merge** (ประวัติเป็นเส้นตรง 1 PR = 1 commit)
- แตก branch จาก `main`: `<type>/<issue-no>-<short-desc>` เช่น `feat/12-ticket-state-machine`, `fix/31-stock-race`, `docs/5-api-design`
- type ใช้ชุดเดียวกับ commit: `feat` `fix` `docs` `refactor` `test` `chore` `ci`
- ลบ branch หลัง merge (ตั้ง auto-delete ใน repo settings)

## 2. Conventional Commits

รูปแบบ: `type(scope): สรุปสั้น ภาษาอังกฤษ ตัวพิมพ์เล็ก ไม่ลงท้ายจุด`

```text
feat(repair): enforce status transitions via state machine
fix(inventory): prevent negative stock on concurrent approvals
docs(api): add approval saga sequence diagram
```

`scope` = ชื่อ service/package/module (`gateway`, `identity`, `customer`, `repair`, `inventory`, `media`, `web`, `contracts`, `service-kit`, `saga`, `ci`, `docker`, …)  
เมื่อ squash merge **ชื่อ PR จะกลายเป็นข้อความ commit** → workflow `pr-title.yml` ตรวจชื่อ PR ให้ตรงรูปแบบนี้

## 3. Pull Request

1. เปิดเป็น **Draft** ได้ตั้งแต่เริ่ม; กด Ready เมื่อพร้อมรีวิว
2. กรอก template (อะไรเปลี่ยน/ทำไม/ทดสอบอย่างไร/ลิงก์ issue `Closes #n`)
3. CI ต้องเขียวทั้งหมด + อย่างน้อย 1 approval จากคนที่ไม่ใช่ผู้เขียน
4. ผู้เขียนเป็นคนกด Squash merge เอง (หลังผ่านเงื่อนไข)

> **ข้อยกเว้นชั่วคราว:** GitHub ไม่ให้ approve PR ของตัวเอง ดังนั้น PR ของ KumPong ให้ใช้ bypass ของ Repository admin แทน approval ไปก่อน **จนกว่า Bon และพี่นอร์ทจะเข้าทีมครบ** — bypass ใช้แทน approval เท่านั้น CI ยังต้องเขียวก่อน merge

## 4. CI — `.github/workflows/ci.yml`

ทำงานเมื่อมี PR และเมื่อ push เข้า `main` (ยกเลิกรันเก่าอัตโนมัติถ้ามี push ใหม่)

| Job                | ทำอะไร                                                                                                                                                                                                                                                                                  | ล้มเมื่อ                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `quality`          | install ครั้งเดียว → `pnpm lint` → `pnpm build` → `pnpm typecheck` → `test` ของ `packages/*` ที่มี script นี้ → สร้างทุก service DB จาก `docker/postgres/init.sql` (Postgres 17 service container ตัวเดียว) → วนรัน migration (ถ้ามี `drizzle/`) และ `test` **ของแต่ละ service กับ DB `_test` ของตัวเอง** | โค้ดไม่ตามมาตรฐาน / type ผิด / build พัง / test แดง |
| `changes`          | ดูว่ามีไฟล์ที่กระทบ Docker เปลี่ยนไหม (`docker/**`, compose, `package.json`, lockfile, `packages/**`, `services/**/package.json`)                                                                                                                                                               | —                                               |
| `docker-build`     | **รันเมื่อ `changes` บอกว่าเกี่ยว** — build image ของ `repair` เป็นตัวแทน (Dockerfile เป็นแบบกลาง `ARG SERVICE`) ไม่ push                                                                                                                                                                         | Dockerfile/workspace พัง                         |
| `compose-validate` | **รันเมื่อเกี่ยวกับ Docker** — `docker compose config`                                                                                                                                                                                                                                        | YAML/anchor ผิด                                  |

> **ทำไมเหลือไม่กี่ job:** เดิมมี 14 job (test ×6 + docker ×6) ซึ่งแต่ละตัวต้อง checkout/install ซ้ำและรอคิว runner ตอนนี้เหลือ 1 job หลัก + job เล็ก — ข้อแลกเปลี่ยนคือ test ของแต่ละ service รันต่อกันแทนขนานกัน (ยังเร็วพอตราบที่ test ชุดเล็ก) และ docker build ของ service อื่นๆ จะไปเจอปัญหาตอน CD บน `main` (ซึ่ง build ทั้ง 6 ตัวอยู่แล้ว) ถ้าอนาคต test ช้าเกิน ~5 นาที ค่อยแยกกลับเป็น matrix ได้
> job ที่ถูกข้ามด้วย `if` ถือว่าผ่านสำหรับ required status checks
> ทุก service มี health test แล้ว script `test` จึงเป็น `vitest run` ไม่มี `--passWithNoTests` — **ห้ามใส่ flag นี้กลับ** เพื่อไม่ให้ CI เขียวหลอกถ้า test หาย

## 5. Workflows อื่นๆ

| ไฟล์              | หน้าที่                                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `pr-title.yml`   | ตรวจชื่อ PR ตาม Conventional Commits                                                                                                            |
| `cd.yml`         | หลัง CI บน `main` ผ่าน → build + push Docker image **ของทุก service (matrix)** ไป **GHCR** → (ถ้าเปิด) เรียก deploy hook ต่อ service                 |
| `dependabot.yml` | อัปเดต dependency (npm รายสัปดาห์แบบ group, GitHub Actions + Docker รายเดือน) · ข้าม major ของ `hono`, `@types/node` และ `typescript` (อัปเองด้วยมือ) |

### CD — `cd.yml` ทำงานอย่างไร

1. ทริกเกอร์ด้วย `workflow_run` ของ CI (เฉพาะ branch `main` และ conclusion = success)
2. Login GHCR ด้วย `GITHUB_TOKEN` (ไม่ต้องสร้าง secret เอง)
3. Matrix ต่อ service: tag `sha-<commit>` และ `latest` → `ghcr.io/mendwells/mendwells/<service>`
4. **Deploy job ปิดอยู่เป็นค่าเริ่มต้น** — จะรันเมื่อมี Repository variable `DEPLOY_ENABLED=true` และมี secret hook ต่อ service (`DEPLOY_HOOK_GATEWAY`, `DEPLOY_HOOK_IDENTITY`, …) ผูกกับ Environment `production`; service ที่ไม่มี hook จะถูกข้าม
5. **Web** ไม่ผ่าน Actions — เชื่อม repo กับ Vercel โดยตรง (preview ทุก PR, production จาก `main`) แล้วตั้ง `API_URL` ชี้ไปที่ gateway **ก่อน build** (Next เก็บค่าไว้ตอน build ถ้าเปลี่ยนต้อง redeploy)

> **ค่าใช้จ่าย:** deploy ครบ 6 service + Postgres บน PaaS ฟรีมักไม่พอ — ทางที่ไม่เสียเงิน คือ demo ในเครื่องด้วย `docker compose --profile full up` (ดู [02 §10](02-architecture.md))

### Secrets / Variables ที่ต้องตั้งเอง (ทำตอน Sprint 5–6)

| ชื่อ                                                          | ชนิด      | ที่ตั้ง                         | ใช้ทำอะไร                                                                                         |
| ----------------------------------------------------------- | -------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| `DEPLOY_ENABLED`                                            | Variable | Repo → Settings → Variables | เปิด deploy job                                                                                   |
| `DEPLOY_HOOK_<SERVICE>`                                     | Secret   | Environment `production`    | URL ที่ PaaS ให้ไว้เรียก deploy ของ service นั้น                                                        |
| `JWT_SECRET`, `INTERNAL_JWT_SECRET`, `DATABASE_URL`, `S3_*` | —        | ตั้งใน **PaaS** ไม่ใช่ GitHub   | runtime config ของแต่ละ service (`JWT_SECRET` ใช้ที่ gateway+identity; `INTERNAL_JWT_SECRET` ใช้ทุกตัว) |

## 6. Branch protection / Ruleset (ตั้งมือใน GitHub — ทำตามขั้นตอนใน [10](10-github-org-setup.md))

ตั้งกฎกับ `main`:

- Require a pull request before merging (1 approval, dismiss stale approvals, require review from Code Owners)
- Require status checks: `quality`, `docker-build`, `compose-validate`, `PR title` (เลือกได้หลังรันสำเร็จแล้ว)
- Require branches to be up to date before merging
- Require linear history · Block force pushes · Block deletions
- Bypass: Repository admin เฉพาะผ่าน pull request (ใช้ตามข้อยกเว้นใน §3) — ค่าที่ตั้งจริงดู [10 §6](10-github-org-setup.md)

## 7. Release

Semantic Versioning, เริ่ม `v0.x` ระหว่างพัฒนา, ติด `v1.0.0` ตอน M3 — สร้างด้วย GitHub Releases (Generate release notes จาก PR ที่ merge)

## 8. Local pre-commit (ทางเลือก ทำใน Sprint 0)

เพิ่ม Husky + lint-staged ให้รัน `biome check --write` กับไฟล์ที่ staged และ commitlint ตรวจ commit message — ยังไม่ใส่ใน scaffold เพื่อไม่ให้บังคับเครื่องของทุกคนก่อนตกลงกัน
