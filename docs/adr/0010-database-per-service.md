# ADR-0010 · Database per service

**สถานะ:** Accepted

## Context

service ที่ใช้ DB ร่วมกันและ join ข้ามกันได้ ถือเป็น "distributed monolith" — ขอบเขต service เป็นเพียงเปลือก

## Decision

- แต่ละ service มี database ของตัวเอง (`mendwell_identity`, `_customer`, `_repair`, `_inventory`, `_media`) และ Drizzle migration ของตัวเอง; **gateway ไม่มี DB**
- บน dev ใช้ Postgres instance เดียว แยกเป็น 5 database (+ `_test` ของแต่ละตัว) เพื่อประหยัดทรัพยากร; production แยก instance ได้โดยเปลี่ยนแค่ `DATABASE_URL`
- **ห้าม FK ข้าม service** — อ้างอิงเป็น uuid ธรรมดา (soft reference)
- ข้อมูลที่ต้องแสดงแม้ต้นทางเปลี่ยน/หาย เก็บเป็น **snapshot**: ticket เก็บชื่อ/เบอร์ลูกค้า, ป้ายอุปกรณ์, ชื่อช่าง; quotation item เก็บชื่อ/SKU/ราคาอะไหล่
- ข้อมูลอ้างอิงข้าม service อ่านผ่าน internal API เท่านั้น; ห้ามต่อ DB ของ service อื่นตรงๆ
- seed ใช้ UUID คงที่ร่วมกันเพื่อให้ข้อมูลตัวอย่างอ้างอิงกันได้

## Consequences

- ✅ deploy/ย้าย/สเกลแต่ละ service อิสระ, schema เปลี่ยนโดยไม่กระทบคนอื่น
- ⚠️ ไม่มี join ข้าม service → ใช้ composition ที่ gateway (history, portal)
- ⚠️ ไม่มี referential integrity ข้าม service → อาจมี uuid ที่ชี้ไปหาของที่ถูกลบ; แก้ด้วย soft-delete (`is_active`) และ snapshot
- ⚠️ ข้อมูลเดียวกันอาจซ้ำ (snapshot) — ตั้งใจและบันทึกไว้ใน [03](../03-database.md)

## Alternatives

- **DB เดียวร่วมกัน (schema ต่อ service):** ง่ายกว่าแต่ไม่บังคับขอบเขต — เก็บเป็นทางถอย
