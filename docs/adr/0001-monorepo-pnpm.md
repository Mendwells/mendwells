# ADR-0001 · Monorepo ด้วย pnpm workspaces

**สถานะ:** Accepted (แก้ไขรอบสอง — ดู [ADR-0009](0009-microservices-boundaries.md))

## Context

Web (Next.js) และ service ต่างๆ (Hono) เป็น TypeScript ทั้งหมด และต้องใช้ enum, Zod schema, ตาราง state machine ชุดเดียวกัน Draft เดิมแยก `backend/` กับ `frontend/` ซึ่งต้อง copy type ไปมา

## Decision

ใช้ **pnpm workspaces** ใน repo เดียว (**monorepo ของหลาย service**): `apps/web`, `services/*` (gateway, identity, customer, repair, inventory, media), `packages/contracts` (`@mendwell/contracts`), `packages/service-kit` (`@mendwell/service-kit`) — packages build ด้วย `tsup` เป็น ESM + `.d.ts`

## Consequences

- ✅ แก้ contract ที่เดียว ทุก service และ web เห็นพร้อมกัน, type error จับได้ตอน typecheck
- ✅ CI ที่เดียว (matrix ต่อ service), PR เดียวแก้ได้ทั้ง provider และ consumer ของ endpoint
- ⚠️ ต้องรัน packages ในโหมด watch ระหว่างพัฒนา (`pnpm dev` จัดการให้)
- ⚠️ Dockerfile ต้อง build จาก root context และใช้ `pnpm deploy` แยกเฉพาะ dependency ของ service นั้น
- ⚠️ การอยู่ repo เดียวไม่ได้บังคับขอบเขต — ต้องระวังไม่ import ข้าม `services/*` (ห้ามเด็ดขาด ให้คุยผ่าน HTTP + contracts)

## Alternatives

- **Turborepo/Nx:** เพิ่ม cache/orchestration แต่เกินความจำเป็นตอนนี้ — เพิ่มทีหลังได้ถ้า build ช้า
- **หลาย repo ต่อ service:** deploy อิสระจริง แต่ทีม 3 คนต้องแบกภาระ publish package + sync version — ไม่คุ้ม
