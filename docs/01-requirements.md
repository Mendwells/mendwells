# 01 · Requirements

ลำดับความสำคัญใช้ MoSCoW: **M**ust / **S**hould / **C**ould  
ID ใช้อ้างอิงใน Issue, PR และ test (เช่น `feat(tickets): ... (FR-22)`)

## 1. Functional Requirements

### Auth & Users

| ID    | ความต้องการ                                                            | Pri |
| ----- | --------------------------------------------------------------------- | --- |
| FR-01 | ล็อกอิน/ล็อกเอาท์ด้วย email + password, session เป็น JWT ใน httpOnly cookie | M   |
| FR-02 | ADMIN สร้าง/ปิดใช้งานผู้ใช้ และกำหนดบทบาท                                   | M   |

### Customers, Devices, History

| ID    | ความต้องการ                                                                           | Pri |
| ----- | ------------------------------------------------------------------------------------ | --- |
| FR-10 | สร้าง/แก้ไข/ค้นหาลูกค้า (ชื่อ, เบอร์, LINE ID)                                               | M   |
| FR-11 | ลงทะเบียนอุปกรณ์ของลูกค้า (ประเภท, รุ่น, ทะเบียน/Serial)                                     | M   |
| FR-12 | **Service History Lookup:** ค้นด้วยเบอร์โทร / ทะเบียน / Serial แล้วเห็น ticket ย้อนหลังทั้งหมด | M   |

### Repair Tickets

| ID    | ความต้องการ                                                                       | Pri |
| ----- | -------------------------------------------------------------------------------- | --- |
| FR-20 | สร้าง ticket (เลือกลูกค้า+อุปกรณ์, บันทึกอาการ) ระบบออก `ticket_code` และ `public_token` | M   |
| FR-21 | มอบหมายช่าง / เปลี่ยนช่าง                                                            | M   |
| FR-22 | เปลี่ยนสถานะตาม state machine เท่านั้น ทุกครั้งบันทึก `repair_status_logs`                 | M   |
| FR-23 | รายการ ticket พร้อมกรองสถานะ/ช่าง/ค้นหา + แบ่งหน้า                                    | M   |
| FR-24 | ช่างบันทึกผลวินิจฉัย (diagnosis notes)                                                 | M   |
| FR-25 | แนบรูปถ่ายจุดเสียหาย (เลือกได้ว่าให้ลูกค้าเห็นหรือไม่)                                        | S   |

### Quotations

| ID    | ความต้องการ                                                          | Pri |
| ----- | ------------------------------------------------------------------- | --- |
| FR-30 | สร้างใบเสนอราคา (อะไหล่ + ค่าแรง), คำนวณ subtotal/VAT/total ฝั่งเซิร์ฟเวอร์ | M   |
| FR-31 | ส่งใบเสนอราคา → ticket เป็น `WAITING_APPROVAL` + ได้ลิงก์ให้ลูกค้า          | M   |
| FR-32 | ลูกค้าอนุมัติ/ปฏิเสธ (ปฏิเสธใส่เหตุผลได้) ผ่านหน้า public                       | M   |
| FR-33 | ปฏิเสธแล้วทำใบใหม่ (version ถัดไป) โดยเวอร์ชันเก่าไม่หาย                    | M   |
| FR-34 | งานเพิ่มระหว่างซ่อม → ใบเสนอราคาแบบ `ADDITIONAL`                        | S   |

### Inventory

| ID    | ความต้องการ                                                               | Pri |
| ----- | ------------------------------------------------------------------------ | --- |
| FR-40 | CRUD อะไหล่ (SKU, ชื่อ, ราคา, จุดสั่งซื้อ)                                       | M   |
| FR-41 | ตัดสต็อกอัตโนมัติเมื่ออนุมัติ — ผ่าน saga + inventory API แบบ idempotent (ADR-0004) | M   |
| FR-42 | รับของเข้า / ปรับสต็อกด้วยมือ ทุกครั้งเป็นแถวใน stock ledger                       | M   |
| FR-43 | แสดงเตือนอะไหล่ใกล้หมด                                                      | S   |

### Customer Portal (public)

| ID    | ความต้องการ                                                     | Pri |
| ----- | -------------------------------------------------------------- | --- |
| FR-50 | เปิดหน้าติดตามด้วย token (จาก QR) ไม่ต้องล็อกอิน                       | M   |
| FR-51 | แสดง timeline สถานะ real-time (polling ทุก ~15 วินาทีพอสำหรับ MVP) | M   |
| FR-52 | ดูใบเสนอราคาปัจจุบัน + รูปที่ร้านเปิดให้ดู                                | M   |
| FR-53 | กดอนุมัติ/ปฏิเสธบนมือถือ                                             | M   |

### Printing & Extras

| ID    | ความต้องการ                       | Pri |
| ----- | -------------------------------- | --- |
| FR-60 | หน้าพิมพ์ใบรับซ่อมพร้อม QR (print CSS) | S   |
| FR-61 | ใบเสนอราคาเป็น PDF                | C   |
| FR-62 | แจ้งเตือนผ่าน LINE Messaging API    | C   |
| FR-63 | Dashboard สรุปงานค้าง / รายได้      | C   |

## 2. Acceptance Criteria ของข้อสำคัญ

**FR-22 State machine**

- Given ticket สถานะ `PENDING` · When ขอเปลี่ยนเป็น `COMPLETED` · Then ได้ `409 INVALID_TRANSITION` และสถานะไม่เปลี่ยน
- Given เปลี่ยนสถานะสำเร็จ · Then มีแถวใหม่ใน `repair_status_logs` ที่มี old/new status, ผู้เปลี่ยน, เวลา
- ตารางการเปลี่ยนที่อนุญาตอยู่ที่ [04-api-design.md §6](04-api-design.md)

**FR-32 + FR-41 Approve & deduct stock**

- Given quotation สถานะ `SENT` และสต็อกพอ · When ลูกค้ากดอนุมัติ · Then quotation=`APPROVED`, ticket=`IN_PROGRESS`, stock ลดตามรายการ PART, มี stock movement 1 แถวต่อรายการ, มี status log (ผ่านสถานะกลาง `APPROVING` ตาม [04 §5](04-api-design.md))
- Given สต็อกไม่พอ · Then สต็อกไม่ถูกตัดเลย (inventory rollback ทั้งก้อน), ใบกลับเป็น `SENT`, ตอบ `409 INSUFFICIENT_STOCK` และหน้า public แสดงข้อความ "ร้านกำลังตรวจสอบอะไหล่"
- Given ลูกค้ากดอนุมัติซ้ำ/พร้อมกัน 2 ครั้ง · Then ตัดสต็อกครั้งเดียวเท่านั้น (idempotent)
- Given inventory ล่ม/ตอบช้าระหว่างอนุมัติ · Then portal ได้ `202` แสดง "กำลังยืนยัน" และเมื่อ inventory กลับมา ระบบทำให้จบเองโดยไม่ตัดซ้ำ (reconciler)

**FR-12 History lookup**

- ค้นด้วยเบอร์ `081-234-5678` และ `0812345678` ต้องได้ผลเดียวกัน (normalize ก่อนค้น)
- ค้นทะเบียนไม่สนตัวพิมพ์เล็ก/ใหญ่และช่องว่าง

**FR-50 Public portal**

- token ผิด → `404` (ไม่บอกว่ามี ticket หรือไม่)
- response ห้ามมีข้อมูลภายใน (ชื่อช่าง, ต้นทุน, user id); เบอร์โทรถ้าแสดงต้อง mask เช่น `081-xxx-5678` และทะเบียน/Serial แสดงเฉพาะ 4 ตัวท้าย

## 3. Non-Functional Requirements

| หมวด            | ข้อกำหนด                                                                                                                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Security        | รหัสผ่านใช้ argon2; JWT ใน httpOnly+Secure+SameSite cookie; rate limit ที่ gateway สำหรับ `/public/*` และ `/auth/login`; ตรวจ role ทุก route ในทุก service; `/internal/*` ไม่ถูก expose; ไม่เก็บ secret ใน repo |
| Data integrity  | จำนวนเงินเก็บเป็น `numeric(12,2)` คำนวณเป็นสตางค์ (จำนวนเต็ม); สต็อกห้ามติดลบด้วย CHECK constraint                                                                                                            |
| Performance     | list ticket 1,000 แถวตอบ < 300 ms บนเครื่อง dev (มี index ตาม [03-database.md](03-database.md))                                                                                                        |
| UX              | หน้า public ใช้งานได้ที่จอ 360 px; ภาษาไทยเป็นหลัก; ปุ่มกดขนาด ≥ 44 px                                                                                                                                       |
| Observability   | request log + `x-request-id` ข้ามทุก service; `GET /health` ต่อ service และ `/health/all` ที่ gateway                                                                                                    |
| Time            | เก็บ `timestamptz` (UTC) แสดงผล `Asia/Bangkok`                                                                                                                                                       |
| Resilience      | เรียกข้าม service มี timeout 3 วินาที; service ปลายทางล่มต้องไม่ทำให้ระบบเสียหาย (degrade หรือตอบ 503 ชัดเจน); การตัดสต็อกต้อง idempotent                                                                          |
| Maintainability | Biome ผ่าน, TypeScript strict, ทุก PR ผ่าน CI                                                                                                                                                          |
