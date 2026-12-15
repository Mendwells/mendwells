# CLAUDE.md — กติกาสำหรับ Claude Code ใน repo นี้

Mendwell: ระบบบริหารร้านซ่อม (ticket + QR tracking, ใบเสนอราคาที่ลูกค้าอนุมัติออนไลน์, ตัดสต็อกอะไหล่) — pnpm monorepo ของ microservices
ภาพรวมทั้งหมดเริ่มที่ `docs/00-overview.md` · **เอกสารใน `docs/` คือ source of truth**

## Stack (ล็อกแล้ว ห้ามเปลี่ยนเอง)

- Frontend: Next.js (App Router) + TypeScript + Tailwind → `apps/web`
- Backend: Hono + TypeScript แยกเป็น 6 service → `services/{gateway,identity,customer,repair,inventory,media}` (Drizzle ORM, PostgreSQL แยก DB ต่อ service, Zod/zod-openapi)
- Shared: `packages/contracts` (`@mendwell/contracts`: Zod/enum/state machine) และ `packages/service-kit` (`@mendwell/service-kit`)
- กติกาสถาปัตยกรรม: **ห้าม import ข้าม `services/*`**, ห้ามต่อ DB ของ service อื่น, service เรียกกันผ่าน HTTP + internal JWT เท่านั้น (ADR-0009, ADR-0010)

## ⛔ ขอบเขตของ AI ใน repo นี้

โปรเจคนี้ **คนในทีมเขียนโค้ดแอปเอง** บทบาทของคุณคือเอกสารและโครง

- **ทำได้:** แก้ `docs/`, README/CONTRIBUTING, `.github/` (workflow, template), config (`package.json`, `tsconfig`, `biome.json`, Dockerfile, compose), ไอคอน/SVG ใน `assets/` และ `apps/web/public/`
- **ห้าม** เขียนหรือแก้ไฟล์ใน `apps/*/src/**`, `services/*/src/**`, `packages/*/src/**`, `services/*/tests/**`, `apps/*/tests/**`, `e2e/**` — ยกเว้นแผนที่คนอนุมัติ (`status: approved`) ระบุไฟล์นั้นไว้ชัดเจน
- **ห้ามแตะ** `TODO.local.md` (ไฟล์ส่วนตัวของ KumPong, อยู่ใน .gitignore), ไฟล์ `.env*` จริง
- **ห้าม** commit/push/merge เอง, ห้ามใส่ secret หรือข้อมูลลูกค้าจริงในไฟล์ใดๆ
- ถ้าแผนกับความเป็นจริงของ repo ขัดกัน หรือไม่แน่ใจ → **หยุดแล้วถามคน** ไม่เดาเอง
- ถ้าต้องแก้ `docs/` ที่ขัดกับเอกสารอื่น ให้แก้ทุกที่ที่เกี่ยวข้องให้สอดคล้องกัน (ดู ID เช่น FR-xx, ADR-xxxx)

## Workflow สองโมเดล (ดู `docs/09-ai-workflow.md`)

- `/plan <เรื่อง>` → Sonnet 5.5 เขียนแผนที่ `docs/plans/PLAN-NNN-*.md` (ไม่แก้ไฟล์อื่น)
- `/execute-plan <NNN>` → Opus 5.5 ทำตามแผนที่ `status: approved` เท่านั้น แล้วเขียนรายงานผลท้ายแผน

## ข้อตกลง

- ภาษา: เอกสารเป็นไทย (ศัพท์เทคนิคอังกฤษ), โค้ด/คอมเมนต์/commit เป็นอังกฤษ
- Commit: Conventional Commits (`feat(repair): ...`) — ดู `docs/08-cicd-and-git-workflow.md`
- ชื่อไฟล์: `kebab-case`; ไฟล์ที่ส่งมอบให้คนใช้ตั้งชื่อด้วยตัวอักษร ตัวเลข ช่องว่าง `. _ -` เท่านั้น
- เงิน: `numeric(12,2)` + คิดเป็นสตางค์ (ADR-0006) · state machine อยู่ใน `packages/contracts`

## คำสั่งที่ใช้บ่อย

```bash
pnpm install        # ติดตั้ง
pnpm setup:env      # สร้าง .env ทุกตัว (มี secret สุ่ม)
pnpm db:up          # เปิด Postgres (Docker)
pnpm dev            # packages + ทุก service + web
pnpm lint           # Biome
pnpm typecheck
pnpm test
pnpm build
```
