# ADR-0009 · Microservices ใน repo เดียว และเส้นแบ่งขอบเขต

**สถานะ:** Accepted

## Context

ผู้ใช้ต้องการเปลี่ยนจาก monolith เป็น microservices เพื่อใช้เป็นผลงานพอร์ตและฝึกสถาปัตยกรรมแบบกระจาย ทีมมี 3 คน ช่วงเวลาจำกัด จึงต้องเลือกจำนวนและขอบเขต service ให้ทำได้จริง

## Decision

6 service (`gateway`, `identity`, `customer`, `repair`, `inventory`, `media`) แบ่งตาม **ความเป็นเจ้าของข้อมูลและกฎธุรกิจ** (ดู [02](../02-architecture.md)):

- `ticket` + `quotation` อยู่ **service เดียวกัน (`repair`)** — เพราะ state machine และใบเสนอราคาต้องเปลี่ยนพร้อมกันแบบ ACID; แยกจะสร้าง saga ที่ไม่จำเป็น
- `inventory` แยก เพราะเป็นเจ้าของ stock + ledger และต้องรับประกัน atomic/idempotent
- `customer` แยก เพราะเป็นข้อมูลอ้างอิงที่มีผู้ใช้หลายจุด (history lookup)
- `media` แยก เพราะเป็น I/O หนักและตัดทิ้งได้
- `gateway` เป็นจุดเข้าเดียว: ตรวจ session, rate limit, route, ประกอบข้อมูล (composition)

**การสื่อสาร:** HTTP/JSON แบบ synchronous ระหว่าง service **ไม่มี message broker** (ยังไม่จำเป็น); dependency graph ไม่มีวงจร (repair → customer, repair → inventory; gateway → ทุกตัว)

**ความปลอดภัยภายใน:** gateway ตรวจ session cookie แล้วออก internal JWT (HS256, อายุ 60 วินาที, secret ร่วม `INTERNAL_JWT_SECRET`); service เรียกกันด้วย JWT ของตัวเอง (`iss=<service>`, `role=SYSTEM`); `/internal/*` ไม่ถูก expose ผ่าน gateway; ทางอัปเกรดในอนาคต: ES256 (public key ต่อ service) หรือ mTLS

## Consequences

- ✅ ขอบเขตและ ownership ชัด, ทำงานคู่ขนานได้, ได้เรื่องเล่าด้านสถาปัตยกรรมในพอร์ต
- ⚠️ ต้นทุนสูงขึ้น: deploy 6 container, network failure, consistency ข้าม service, debug ข้าม service (แก้บางส่วนด้วย `x-request-id`)
- ⚠️ KumPong เป็นคอขวด (gateway + identity + repair + kit) — ลดด้วย walking skeleton ใน Sprint 0
- ⚠️ secret ร่วม HS256: service ที่ถูกเจาะ ปลอม token ของ service อื่นได้ — ยอมรับใน MVP
- **ทางถอย:** ยุบ `customer` + `inventory` เข้า `repair` เป็น module (เส้นแบ่งในโค้ดออกแบบให้ทำได้)

## Alternatives

- **Monolith แบบ modular:** เหมาะกับทีมนี้ที่สุดในเชิงวิศวกรรม — ไม่เลือกเพราะผู้ใช้ต้องการ microservices
- **Event-driven + broker (NATS/RabbitMQ/Kafka):** เพิ่มความทนทาน แต่เกินกำลังทีมตอนนี้
- **Service ละเอียดกว่านี้ (ticket / quotation / user แยก):** ทำให้ต้องมี saga เพิ่มโดยไม่ได้ประโยชน์
