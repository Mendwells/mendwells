# ADR-0004 · ตัดสต็อกด้วย Saga + idempotent inventory API + ledger

**สถานะ:** Accepted (เขียนใหม่รอบสอง — แทนแบบ transaction เดียว)

## Context

การอนุมัติต้องตัดสต็อกอัตโนมัติ ความเสี่ยง: (1) ลูกค้ากดซ้ำ/สอง tab พร้อมกัน (2) ช่างปรับสต็อกพร้อมกัน (3) สต็อกติดลบ (4) หาไม่เจอว่าสต็อกหายไปไหน — และเมื่อแยก service, quotation (repair DB) กับ stock (inventory DB) **ไม่อยู่ใน transaction เดียวกันอีกต่อไป** (ทั้งสองอาจพังคนละจังหวะ)

## Decision

**Orchestrated saga ที่ `repair` เป็นผู้คุม** (ลำดับเต็มดู [04 §5](../04-api-design.md)):

1. **TX1 ใน repair:** `UPDATE quotations SET status='APPROVING' WHERE id=? AND status='SENT'` (0 แถว = ถูกจัดการแล้ว ตอบตามสถานะปัจจุบัน)
2. เรียก inventory `POST /internal/stock/deductions` พร้อม **idempotency key `quotation:<id>`**
3. **inventory (transaction ของตัวเอง):** แทรก `stock_deductions` (UNIQUE key) → ตัดแบบ atomic ต่อรายการ `UPDATE parts SET stock_qty = stock_qty - :q WHERE id=:id AND stock_qty >= :q` → ถ้ารายการใดไม่พอ rollback ทั้งก้อน (ตอบ 409) → บันทึก `stock_movements` ทุกรายการ; `CHECK (stock_qty >= 0)` เป็นตาข่ายสุดท้าย; ตัดเรียงตาม `part_id` ลด deadlock; เรียกซ้ำด้วย key เดิมได้ผลเดิมโดยไม่ตัดซ้ำ
4. **TX2 ใน repair:** สำเร็จ → `APPROVED` + ticket `IN_PROGRESS` + status log; 409 → ใบกลับเป็น `SENT`; timeout/5xx → ปล่อยค้าง `APPROVING` และตอบ 202
5. **Reconciler (job ใน repair)** วนหาใบที่ `APPROVING` เกินเวลา แล้วเรียกขั้น 2 ซ้ำด้วย key เดิมจนจบ
6. **Release** (`/internal/stock/deductions/:key/release`) เตรียมไว้สำหรับการยกเลิกหลังตัด (Open Question Q1)

เช็คสต็อก "เตือน" ตอน `send` (ไม่ reserve) — การตัดสินจริงเกิดตอนอนุมัติเท่านั้น

## Consequences

- ✅ ถูกต้องภายใต้ concurrency และความล้มเหลวบางส่วน โดยไม่ต้องมี broker/2PC
- ✅ `stock_qty = SUM(delta)` ตรวจ invariant ได้
- ⚠️ มีสถานะกลาง `APPROVING` ที่ UI (portal/staff) ต้องรองรับ
- ⚠️ ต้องเขียน test ความล้มเหลว (inventory ล่ม/ซ้ำ/repair ตายกลางทาง) — ดู [07 §2](../07-testing-strategy.md)
- ⚠️ ถ้าสต็อกไม่พอตอนลูกค้ากด ลูกค้าอนุมัติไม่สำเร็จ → ต้องมี UX รองรับ (Q2)

## Alternatives

- **Two-phase commit / XA:** ไม่คุ้มและ Postgres ข้ามฐานข้อมูลทำยาก
- **Outbox + message broker:** ถูกต้องและยืดหยุ่นกว่า แต่เพิ่ม infrastructure ที่ทีมเล็กไม่ต้องการตอนนี้ (ดู [ADR-0009](0009-microservices-boundaries.md))
- **Soft reserve ตอน send:** ต้องมีกลไกปล่อยคืนเมื่อใบหมดอายุ/ถูกปฏิเสธ — ซับซ้อนเกินสำหรับ MVP
- **ให้ inventory อยู่ใน repair DB:** ง่ายสุดแต่ขัดกับเป้าหมายแยก service (เก็บเป็นทางถอย)
