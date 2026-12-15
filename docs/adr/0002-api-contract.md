# ADR-0002 · Contract ระหว่าง service และ Web

**สถานะ:** Accepted — ต้องผ่าน **Spike Sprint 0** ก่อนยืนยัน (แก้ไขรอบสอง)

## Context

อยากได้ "end-to-end type safety" และเอกสาร OpenAPI ที่ใช้โชว์ในพอร์ต; ตอนนี้มีหลาย service ที่ต้องเรียกกันและต้องตรงกัน

## Decision

1. request/response ทุกตัวนิยามด้วย **Zod** ใน `packages/contracts/src/schemas/` (หนึ่งไฟล์ต่อโดเมน, เจ้าของ service เป็นเจ้าของไฟล์)
   - **ข้อยกเว้น:** schema ของ internal API (`/internal/*`) ทุก service รวมอยู่ใน `internal.ts` ไฟล์เดียว เจ้าของคือ KumPong เพราะเป็นสัญญาระหว่างสองฝั่งที่ต้องล็อกพร้อมกัน — การแก้ต้องให้เจ้าของ service ผู้ให้บริการรีวิวด้วย (ตัดสินใจใน PLAN-003)
2. แต่ละ service ใช้ `@hono/zod-openapi` → validation + `/openapi.json` + Scalar UI ของตัวเอง
3. **Web** เรียกผ่าน gateway; type ของ request/response มาจาก `@mendwell/contracts` (web พึ่ง contracts ไม่พึ่ง service ใดๆ)
4. service เรียกกันผ่าน `service-client` ที่ parse response ด้วย schema ใน contracts

**Spike (KumPong, Sprint 0):** ลอง Hono RPC (`hc`) กับ route ของ `@hono/zod-openapi` ว่าใช้ได้ไหมเมื่อมีหลาย app ถ้าไม่ผ่าน → fallback: ใช้ Zod schema จาก contracts สร้าง client เอง หรือ generate จาก `/openapi.json` (`openapi-typescript`)

## Consequences

- ✅ เปลี่ยน schema ที่ contracts แล้วทั้ง provider/consumer/web แดงที่ typecheck ทันที
- ✅ web ไม่ผูกกับโค้ด service ใดๆ (ไม่มี `import type` ข้ามไปยัง service)
- ⚠️ gateway เป็นจุดรวมการ route — route table ต้องตรงกับ contracts (มี contract test)

## Alternatives

- **tRPC:** เปลี่ยนจาก REST ทำให้เสียเอกสาร OpenAPI และไม่ตรงกับ Hono ที่ล็อกไว้
- **เขียน type ซ้ำในแต่ละ service:** เสี่ยงไม่ตรงกัน — ตรงข้ามกับเหตุผลที่ใช้ monorepo
