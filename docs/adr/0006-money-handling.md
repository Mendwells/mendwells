# ADR-0006 · การจัดการเงิน

**สถานะ:** Accepted

## Context

ใบเสนอราคาต้องคิดยอด+VAT ถูกต้องเป๊ะ (เช่น 0.1 + 0.2 ใน float ≠ 0.3)

## Decision

- **DB:** `numeric(12,2)` ทุกคอลัมน์เงิน (Drizzle คืนค่าเป็น `string`)
- **โค้ด:** แปลงเป็นจำนวนเต็ม **สตางค์** ก่อนคำนวณ (`lib/money.ts`) แล้วแปลงกลับเป็น string ทศนิยม 2 ตำแหน่ง
- **VAT:** อ่านจาก env `VAT_RATE` (ค่าเริ่มต้น `0.07`) แล้ว **snapshot** ลง `quotations.vat_rate`; ปัดเศษ half-up ที่ระดับยอดรวมของใบ (ไม่ปัดรายบรรทัด) — ทีมต้องยืนยันกฎปัดเศษนี้ก่อนเขียน test
- **ราคา:** `quotation_items.unit_price` เป็น snapshot ไม่อ้างอิง `parts.unit_price` ภายหลัง
- **JSON:** ส่งเป็น string (`"1250.00"`)
- เซิร์ฟเวอร์คิดยอดเองทุกครั้ง — **ไม่เชื่อ** ยอดที่ client ส่งมา

## Consequences

- ✅ ไม่มี floating-point error, ตรวจสอบย้อนหลังได้
- ⚠️ ต้องมี unit test ครอบ `money.ts` เป็นอย่างแรก (ดู [07](../07-testing-strategy.md))

## Alternatives

เก็บเป็น integer สตางค์ใน DB (ถูกต้องเหมือนกัน แต่อ่านใน SQL/ยากกว่า) หรือใช้ไลบรารี decimal (เพิ่ม dependency โดยไม่จำเป็นเมื่อมีแค่บวก/คูณ/ปัดเศษ)
