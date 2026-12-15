# ADR-0003 · ใบเสนอราคาเป็น entity ที่มีเวอร์ชัน

**สถานะ:** Accepted

## Context

Draft เก็บรายการอะไหล่/ค่าแรงใน `ticket_items` ผูกกับ ticket ตรงๆ แต่ในงานจริง ลูกค้าอาจปฏิเสธแล้วร้านแก้ราคา หรือพบงานเพิ่มระหว่างซ่อม ต้องตอบได้ว่า "ลูกค้าอนุมัติใบไหน เวลาไหน ราคาเท่าไร"

## Decision

- `quotations` (ผูก ticket, `version`, `kind` INITIAL/ADDITIONAL, `status`) + `quotation_items`
- รายการเก็บ **snapshot** ของชื่อและราคา ณ เวลาที่ทำใบ
- สถานะ: DRAFT, SENT, **APPROVING** (กำลังรอ inventory ยืนยันตัดสต็อก — ดู [ADR-0004](0004-stock-deduction.md)), APPROVED, REJECTED, SUPERSEDED
- มีใบที่ "ยังเปิดอยู่" (`SENT` หรือ `APPROVING`) ได้ใบเดียวต่อ ticket (`UNIQUE(ticket_id) WHERE status IN ('SENT','APPROVING')`)
- ticket และ quotation อยู่ใน service เดียวกัน (`repair`) เพื่อให้ state machine เป็น ACID
- ใบที่ถูกปฏิเสธ/แทนที่ **ไม่ถูกลบ** (`REJECTED`/`SUPERSEDED`)
- ยอดรวมของ ticket = ผลรวมของใบที่ `APPROVED` ทั้งหมด
- ใบ `ADDITIONAL` มีเฉพาะรายการที่เพิ่ม และตัดสต็อกเฉพาะรายการในใบนั้น → ไม่ต้องคำนวณส่วนต่างของใบก่อนหน้า

## Consequences

- ✅ มีหลักฐานการอนุมัติ, ไม่เสียประวัติ, ตัดสต็อกไม่ซ้ำ
- ⚠️ query ซับซ้อนขึ้นเล็กน้อย (join quotations)
- ⚠️ ชื่อ/ราคาอะไหล่ในรายการเป็น snapshot จาก inventory ณ ตอนทำใบ (ไม่มี FK ข้าม service)

## Alternatives

- เก็บรายการไว้ที่ ticket แล้วเขียนทับ: ง่ายสุดแต่ไม่มีประวัติ — ไม่เหมาะกับจุดขายเรื่องหลักฐานอนุมัติ
