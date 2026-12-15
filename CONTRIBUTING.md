# Contributing

สรุปสั้นๆ (รายละเอียดเต็มอยู่ใน [docs/08-cicd-and-git-workflow.md](docs/08-cicd-and-git-workflow.md) และ [docs/05-team-and-ownership.md](docs/05-team-and-ownership.md))

**เพิ่งเข้าทีม?** เริ่มที่ [docs/11-onboarding.md](docs/11-onboarding.md) — ติดตั้งเครื่องมือจนถึงเปิด PR แรก

**จะทำอะไรต่อ?** ดู [งานถัดไปของแต่ละคน](docs/sprints/next-tasks.md)

1. หยิบ Issue จาก board → แตก branch จาก `main`: `feat/<issue>-<desc>`
2. ทำงาน + เขียน test + อัปเดตเอกสารที่เกี่ยวข้อง
3. รัน `pnpm format` ก่อน commit ทุกครั้ง แล้วรันก่อน push: `pnpm lint && pnpm typecheck && pnpm test`
4. ถ้าแก้ endpoint ที่ service อื่นเรียก: แก้ `packages/contracts` และฝั่งผู้เรียกใน PR เดียวกัน
5. เปิด PR (ชื่อเป็น Conventional Commits เช่น `feat(repair): add status transitions`) กรอก template
6. รอ CI เขียว + 1 approval → ผู้เขียน **Squash merge** เอง (ข้อยกเว้นชั่วคราวของ PR ของ KumPong: [docs/08 §3](docs/08-cicd-and-git-workflow.md))
7. ห้าม push ตรงเข้า `main`

ใช้ AI ช่วยงานได้ตามกติกาใน [docs/09-ai-workflow.md](docs/09-ai-workflow.md) — คนเป็นผู้เขียนโค้ดแอปและรับผิดชอบทุกบรรทัดที่ commit
