# 11 · Onboarding: เริ่มงานวันแรก

สำหรับ **Bon** (`@qonnow`) และ **พี่นอร์ท** (`@SaBo4K`) — ทำจากบนลงล่าง จบแล้วจะรันโปรเจคในเครื่องได้และเปิด PR แรกเป็น
คำสั่งทั้งหมดใช้ได้ทั้ง PowerShell และ Git Bash

## 1. รับคำเชิญ

1. เปิดอีเมลจาก GitHub หรือเข้า <https://github.com/orgs/Mendwells/invitation> แล้วกด **Join Mendwells** (ต้องล็อกอินด้วยบัญชีที่ถูกเชิญ)
2. เปิด <https://github.com/Mendwells/mendwells> — repo เป็น public จึงเห็นได้แม้ยังไม่รับเชิญ แต่จะ **push ไม่ได้** จนกว่าจะรับ

ถ้าไม่เจอคำเชิญหรือคำเชิญหมดอายุ ให้บอก KumPong ส่งใหม่

## 2. ติดตั้งเครื่องมือ

| เครื่องมือ        | เวอร์ชัน                                       | ดาวน์โหลด                                         |
| -------------- | -------------------------------------------- | ------------------------------------------------ |
| Git            | ล่าสุด                                         | <https://git-scm.com>                            |
| Node.js        | 24 (ตาม `.nvmrc`; ต่ำสุดที่รองรับคือ 22)           | <https://nodejs.org>                             |
| pnpm           | 10                                           | `npm install -g pnpm@10`                         |
| Docker Desktop | ล่าสุด (Windows เลือกใช้ WSL 2 ตอนติดตั้ง)          | <https://www.docker.com/products/docker-desktop> |
| VS Code        | ล่าสุด + extension **Biome** (`biomejs.biome`) | <https://code.visualstudio.com>                  |

ปิดแล้วเปิด terminal ใหม่ จากนั้นตรวจว่าทุกคำสั่งตอบเลขเวอร์ชัน:

```bash
git --version
node -v
pnpm -v
docker --version
```

## 3. ตั้งชื่อผู้ commit

```bash
git config --global user.name "<ชื่อที่อยากให้แสดง>"
git config --global user.email "<อีเมลที่ผูกกับ GitHub>"
```

> repo นี้เป็น public อีเมลใน commit ทุกคนเห็นได้ ถ้าไม่อยากเปิดเผย ให้ใช้อีเมล `...@users.noreply.github.com` จาก GitHub → **Settings → Emails**

## 4. Clone และรันครั้งแรก

เปิด Docker Desktop ให้ขึ้นสถานะ running ก่อน แล้วรันทีละบรรทัด:

```bash
git clone https://github.com/Mendwells/mendwells.git
cd mendwells
pnpm install
pnpm setup:env
pnpm db:up
pnpm dev
```

| คำสั่ง             | ทำอะไร                                                            |
| ---------------- | ----------------------------------------------------------------- |
| `pnpm install`   | ติดตั้ง dependency ของทุก package (รวม Biome)                         |
| `pnpm setup:env` | สร้าง `.env` ของทุก service พร้อม secret สุ่ม — ไฟล์ที่มีอยู่แล้วจะไม่ถูกเขียนทับ |
| `pnpm db:up`     | เปิด PostgreSQL ใน Docker และสร้าง database ของทุก service ในครั้งแรก  |
| `pnpm dev`       | build packages แล้วเปิดทุก service + web ค้างไว้ (หยุดด้วย `Ctrl+C`)     |

### ควรเห็นอะไร

| เปิด                                       | ผลที่ถูกต้อง                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| <http://localhost:3000>                   | คำว่า `Mendwell`                                                                                                               |
| <http://localhost:3000/api/v1/health/all> | ทุก service เป็น `ok` (เกณฑ์ M0 ใน [06 §3](06-roadmap.md)) ถ้าตัวไหนเป็น `error` ให้ดู database ถ้าเป็น `down` ให้ดูว่า service นั้นเปิดอยู่ไหม |
| <http://localhost:3102/docs>              | เอกสาร API ของ customer (service อื่นเปลี่ยนพอร์ตเป็น 3101–3105) ต้องมีอินเทอร์เน็ต                                                      |

### Login ใน dev

ใช้บัญชีจริงใน database ของ identity จึงต้องรัน `db:migrate` และ `db:seed` ของ identity ก่อน (ดู [หัวข้อถัดไป](#เมื่อ-service-มีตารางแล้ว)) แล้วส่ง `POST /api/v1/auth/login` ด้วย email ในตาราง ทุกบัญชีใช้รหัสผ่านเดียวกัน คือค่า `DEV_PASSWORD` ใน [`seed.ts`](../services/identity/src/db/seed.ts)

| Email                | Role         |
| -------------------- | ------------ |
| `admin@example.test` | `ADMIN`      |
| `staff@example.test` | `STAFF`      |
| `tech@example.test`  | `TECHNICIAN` |

> ⚠️ รหัสผ่านนี้อยู่ใน repo ที่เป็น public ใครที่อยู่ในวง LAN เดียวกันก็ login ได้ **ห้ามใส่ข้อมูลลูกค้าจริงใน dev** และห้าม seed บัญชีชุดนี้ลง production

### เมื่อ service มีตารางแล้ว

service ไหนมีโฟลเดอร์ `services/<ชื่อ>/drizzle/` ให้รันคำสั่งเหล่านี้หลัง `pnpm db:up` และทุกครั้งที่ `git pull` ได้ migration ใหม่ (ตอนนี้มี `identity` และ `repair` ทุกคนต้องรัน ส่วน service อื่นให้เปลี่ยนชื่อในคำสั่งเมื่อมีตาราง `repair` ยังไม่มีข้อมูลตัวอย่าง จึงรันแค่ `db:migrate`):

```bash
pnpm --filter @mendwell/identity db:migrate
pnpm --filter @mendwell/identity db:seed
pnpm --filter @mendwell/repair db:migrate
```

วิธีเพิ่มตารางเองอยู่ที่ [02 §5.2](02-architecture.md)

## 5. งานของแต่ละคน

| ใคร                   | เป็นเจ้าของ                                                                                       | อ่านก่อนเริ่ม                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Bon** (`@qonnow`)   | `services/customer`, `services/inventory`, หน้า `customers` และ `parts` ใน `apps/web`            | [04 §3–4](04-api-design.md) ส่วน customer/inventory, [03 §4 และ §6](03-database.md)                 |
| **พี่นอร์ท** (`@SaBo4K`) | `services/media`, โครง `apps/web` (layout, login, หน้า ticket), Customer Portal `/track/[token]` | [02 §8](02-architecture.md), [04 §3–4](04-api-design.md) ส่วน media/Public, [03 §7](03-database.md) |

ขอบเขตเต็มอยู่ใน [05 §3](05-team-and-ownership.md) ส่วน **ต้องทำอะไรก่อนหลัง อยู่ใน [งานถัดไปของแต่ละคน](sprints/next-tasks.md)** (มีของ KumPong ด้วย)

**อ่านต่อ:** [คู่มือลงมือ Sprint 0](sprints/sprint-0-guide.md) เขียนไว้ให้ KumPong แต่มีประโยชน์ถ้าอยากรู้ว่า `service-kit` และสัญญา internal API ที่ต้องใช้หน้าตาเป็นอย่างไร

กติกาที่พลาดบ่อย:

- **ห้าม import ข้าม `services/*`** และห้ามต่อ database ของ service อื่น — เรียกผ่าน HTTP เท่านั้น
- **ห้ามแก้ `packages/service-kit` ตรงๆ** — วิธีเพิ่ม route โดยไม่ต้องแก้อยู่ที่ [02 §5.1](02-architecture.md) ถ้า service-kit ยังไม่มีสิ่งที่ต้องการ ให้เปิด Issue หรือ PR ให้ KumPong รีวิว
- **เพิ่มตารางด้วย migration ไม่ใช่ `db:push`** — ขั้นตอนอยู่ที่ [02 §5.2](02-architecture.md)
- โค้ด คอมเมนต์ และ commit เป็น **ภาษาอังกฤษ** ส่วนเอกสารและข้อความบน UI เป็นภาษาไทย

## 6. ทำงานหนึ่งชิ้น ตั้งแต่ต้นจนเปิด PR

ตัวอย่างนี้สมมติว่าได้ Issue หมายเลข 12

**1) แตก branch จาก `main` ล่าสุด** — ชื่อเป็น `<type>/<issue>-<desc>`

```bash
git switch main
git pull
pnpm install
pnpm build:packages
git switch -c feat/12-customer-crud
```

`type` ที่ใช้ได้: `feat` `fix` `docs` `refactor` `test` `chore` `ci`

**2) เขียนโค้ดและ test** ตาม Acceptance ใน Issue

**3) จัดรูปแบบก่อน commit ทุกครั้ง**

```bash
pnpm format
```

> ⚠️ **ถ้าข้ามขั้นนี้ CI จะแดง** เพราะ job `quality` รัน `pnpm lint` ซึ่งตรวจทั้งโค้ดและตาราง Markdown

**4) ตรวจในเครื่อง** (`pnpm test` ต้องเปิด `pnpm db:up` ไว้)

```bash
pnpm lint
pnpm typecheck
pnpm test
```

**5) Commit แล้ว push** — ดูด้วย `git status` ก่อน แล้ว add เฉพาะโฟลเดอร์ที่ตั้งใจแก้

```bash
git status
git add services/customer packages/contracts
git commit -m "feat(customer): add customer crud"
git push -u origin feat/12-customer-crud
```

> ไม่แนะนำให้ใช้ `git add .` เพราะไฟล์ที่ไม่เกี่ยวกับงานอาจติดไปใน PR

push ครั้งแรกจะมีหน้าต่างให้ล็อกอิน GitHub ผ่านเบราว์เซอร์

**6) เปิด PR**

- กดลิงก์ที่ขึ้นหลัง push หรือปุ่ม **Compare & pull request** บนหน้า repo
- **ชื่อ PR** เป็น Conventional Commits: `type(scope): summary` ภาษาอังกฤษ ขึ้นต้นตัวพิมพ์เล็ก ไม่ลงท้ายด้วยจุด เช่น `feat(customer): add customer crud`
- กรอก template และใส่ `Closes #12` เพื่อให้ Issue ปิดเองตอน merge
- รอ CI เขียวและ 1 approval แล้วกด **Squash and merge** เอง

ห้าม push ตรงเข้า `main` (ระบบกันไว้แล้ว) รายละเอียดเพิ่มเติมอยู่ใน [08](08-cicd-and-git-workflow.md)

## 7. ปัญหาที่เจอบ่อย (โดยเฉพาะ Windows)

| อาการ                                                                                | สาเหตุ                                   | วิธีแก้                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `'biome' is not recognized as an internal or external command`                       | ยังไม่ได้ติดตั้ง dependency                   | รัน `pnpm install` ที่โฟลเดอร์นอกสุดของ repo                                                                                                                                                                                  |
| `pnpm.ps1 cannot be loaded because running scripts is disabled`                      | PowerShell ไม่ให้รันสคริปต์                  | รัน `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` แล้วเปิด terminal ใหม่ หรือใช้ Git Bash                                                                                                                              |
| `pnpm` is not recognized                                                             | ยังไม่ได้ติดตั้ง หรือ terminal เปิดค้างไว้ก่อนติดตั้ง | รัน `npm install -g pnpm@10` แล้วเปิด terminal ใหม่                                                                                                                                                                          |
| `Cannot connect to the Docker daemon` / `docker_engine`                              | Docker Desktop ยังไม่เปิด                  | เปิด Docker Desktop รอจนขึ้น running แล้วรัน `pnpm db:up` ใหม่                                                                                                                                                                 |
| `port is already allocated` / `address already in use` ที่ 5432                        | มี PostgreSQL อื่นในเครื่องใช้พอร์ตอยู่          | ปิดตัวเดิม (Windows: **Services** → `postgresql-...` → Stop · macOS ที่ลงผ่าน Homebrew: ดูชื่อด้วย `brew services list` แล้วรัน `brew services stop postgresql@<เวอร์ชัน>`) แล้วรัน `pnpm db:up` ใหม่                                     |
| `EADDRINUSE` ที่ 3000 หรือ 3001–3105                                                    | มี `pnpm dev` เก่าค้างอยู่                   | Windows: หา PID ด้วย `netstat -ano \| findstr :3000` แล้วปิดด้วย `taskkill /PID <PID> /F` · macOS: หา PID ด้วย `lsof -nP -iTCP:3000 -sTCP:LISTEN` แล้วปิดด้วย `kill <PID>` (ถ้าไม่ยอมปิดใช้ `kill -9 <PID>`) · ถ้าเป็นพอร์ตอื่นให้เปลี่ยนเลข |
| `.env` not found ตอน `pnpm dev`                                                      | ยังไม่ได้สร้างไฟล์ env                       | รัน `pnpm setup:env`                                                                                                                                                                                                      |
| `Cannot find module '@mendwell/contracts'` หรือ `Failed to resolve entry for package` | ยังไม่ได้ build packages                   | รัน `pnpm build:packages` (`pnpm dev` ทำให้เอง)                                                                                                                                                                            |
| typecheck ของ web ฟ้องไฟล์ใน `.next/types` ว่าหาหน้าที่ลบไปแล้วไม่เจอ                        | ไฟล์เก่าจาก build ก่อนหน้า                  | ลบโฟลเดอร์ `apps/web/.next` แล้วรันใหม่                                                                                                                                                                                      |
| `relation "..." does not exist` ตอน test                                             | database `_test` ยังไม่ได้ migrate         | ทำข้อ 4 ของ [02 §5.2](02-architecture.md)                                                                                                                                                                                 |
| CI แดงที่ขั้น **Lint (Biome)**                                                           | ลืม format                               | รัน `pnpm format` แล้ว commit และ push ซ้ำ                                                                                                                                                                                  |
| check **PR title** แดง                                                               | ชื่อ PR ไม่ตรงรูปแบบ                        | แก้ชื่อ PR บน GitHub — check รันใหม่เอง ไม่ต้อง push                                                                                                                                                                            |
| `403` / `Permission denied` ตอน push                                                 | ยังไม่รับคำเชิญ หรือ Git จำบัญชี GitHub อื่นไว้   | รับคำเชิญ (§1); ถ้ายังไม่ได้ ลบรายการ `git:https://github.com` ใน **Credential Manager** (Windows) หรือ `github.com` ใน **Keychain Access** (macOS) แล้ว push ใหม่                                                                |

## 8. ขอความช่วยเหลือ

- **ติดเกิน 2 ชั่วโมงให้ถามทันที** — เป็นข้อตกลงของทีม ([05 §6](05-team-and-ownership.md)) ไม่ใช่การรบกวน
- ถามในกลุ่มแชทของทีม โดยแนบ: กำลังทำ Issue ไหน, คำสั่งที่รัน, ข้อความ error เต็มๆ และสิ่งที่ลองไปแล้ว
- คำถามเกี่ยวกับโค้ดที่เขียนอยู่ ให้เปิด **Draft PR** แล้วคอมเมนต์ที่บรรทัดนั้น
- ก่อนแปะ log หรือภาพหน้าจอ ตรวจว่าไม่มีค่าจากไฟล์ `.env`

## เช็กลิสต์จบ onboarding

- [ ] รับคำเชิญเข้า `Mendwells` แล้ว
- [ ] `pnpm dev` รันได้ และ <http://localhost:3000> แสดงหน้าเว็บ
- [ ] `pnpm lint` ผ่านในเครื่อง
- [ ] อ่านเอกสารของส่วนที่ตัวเองเป็นเจ้าของ (§5) แล้ว
- [ ] รู้ว่า Issue แรกของตัวเองคืออะไร ([งานถัดไปของแต่ละคน](sprints/next-tasks.md))
