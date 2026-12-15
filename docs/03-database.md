# 03 · Database Design

> เวอร์ชัน microservices: **หนึ่ง database ต่อหนึ่ง service** ([ADR-0010](adr/0010-database-per-service.md))  
> Source of truth ของโค้ดคือ `services/<name>/src/db/schema.ts` — ถ้าแก้ schema ให้แก้เอกสารนี้ใน PR เดียวกัน

## 1. กติกาข้าม service (สำคัญที่สุดของเอกสารนี้)

1. **ไม่มี foreign key ข้าม database** — อ้างอิงข้าม service เก็บเป็น `uuid` ธรรมดา (soft reference) ตรวจความมีอยู่ด้วยการเรียก API ตอนเขียน
2. **ไม่ join ข้าม service** — ถ้าต้องการข้อมูลสองฝั่ง ให้ประกอบที่ gateway หรือ **snapshot** ข้อมูลที่จำเป็นไว้ในตารางของตัวเอง
3. **Snapshot ไว้เมื่อข้อมูลต้อง "ตรงตามเวลาที่เกิดเหตุ"** เช่น ชื่อ/เบอร์ลูกค้าบน ticket, ชื่อ/ราคาอะไหล่บนใบเสนอราคา (ตรงกับหลัก [ADR-0006](adr/0006-money-handling.md))
4. migration ของแต่ละ service เป็นอิสระ — ห้ามให้ migration ของ service หนึ่งอ้างตารางของอีก service

```mermaid
flowchart LR
  subgraph identity DB
    users
  end
  subgraph customer DB
    customers --- devices
  end
  subgraph repair DB
    repair_tickets --- quotations --- quotation_items
    repair_tickets --- repair_status_logs
    ticket_counters
  end
  subgraph inventory DB
    parts --- stock_movements
    stock_deductions --- stock_movements
  end
  subgraph media DB
    ticket_attachments
  end
  repair_tickets -. "device_id, customer_id (soft ref)" .-> devices
  repair_tickets -. "created_by, technician_id (soft ref)" .-> users
  quotation_items -. "part_id (soft ref)" .-> parts
  stock_movements -. "ticket_id, quotation_id (soft ref)" .-> repair_tickets
  ticket_attachments -. "ticket_id (soft ref)" .-> repair_tickets
```

เส้นประ = อ้างอิงแบบ soft (ไม่มี FK)

## 2. Enums

| Enum               | ค่า                                                                                                | อยู่ใน service |
| ------------------ | ------------------------------------------------------------------------------------------------- | ------------ |
| `user_role`        | `ADMIN`, `STAFF`, `TECHNICIAN`                                                                    | identity     |
| `device_type`      | `VEHICLE`, `COMPUTER`, `PHONE`, `OTHER`                                                           | customer     |
| `ticket_status`    | `PENDING`, `DIAGNOSING`, `WAITING_APPROVAL`, `IN_PROGRESS`, `COMPLETED`, `DELIVERED`, `CANCELLED` | repair       |
| `quotation_kind`   | `INITIAL`, `ADDITIONAL`                                                                           | repair       |
| `quotation_status` | `DRAFT`, `SENT`, **`APPROVING`**, `APPROVED`, `REJECTED`, `SUPERSEDED`                            | repair       |
| `item_type`        | `PART`, `LABOR`                                                                                   | repair       |
| `actor_type`       | `STAFF`, `CUSTOMER`, `SYSTEM`                                                                     | repair       |
| `stock_reason`     | `RECEIVE`, `ISSUE_TO_TICKET`, `ADJUSTMENT`, `RETURN`                                              | inventory    |
| `deduction_status` | `DEDUCTED`, `RELEASED`                                                                            | inventory    |

Enum ที่ service อื่นต้องรู้ (เช่น `ticket_status`, `user_role`) นิยามซ้ำเป็น Zod enum ใน `packages/contracts` — เป็น source ร่วม ไม่ใช่ตารางร่วม

ทุกตารางมี `id uuid PK default gen_random_uuid()` และ `created_at timestamptz default now()` (ไม่ได้เขียนซ้ำ) ตารางที่แก้ไขได้มี `updated_at`

---

## 3. identity DB

### users

| คอลัมน์         | ชนิด                      | หมายเหตุ         |
| ------------- | ------------------------ | --------------- |
| name          | text NOT NULL            |                 |
| email         | text NOT NULL **UNIQUE** | ตัวพิมพ์เล็ก        |
| password_hash | text NOT NULL            | argon2          |
| role          | user_role NOT NULL       |                 |
| is_active     | boolean default true     | ปิดใช้งานแทนการลบ |

---

## 4. customer DB

### customers

| คอลัมน์            | ชนิด                      | หมายเหตุ                     |
| ---------------- | ------------------------ | --------------------------- |
| name             | text NOT NULL            |                             |
| phone            | text NOT NULL            | ค่าที่พิมพ์ (แสดงผล)             |
| phone_normalized | text NOT NULL **UNIQUE** | เหลือเฉพาะตัวเลข, `+66` → `0` |
| line_id          | text NULL                |                             |

### devices

| คอลัมน์                 | ชนิด                          | หมายเหตุ                                                           |
| --------------------- | ---------------------------- | ----------------------------------------------------------------- |
| customer_id           | uuid FK → customers NOT NULL | (FK ภายใน DB เดียวกัน ✅)                                           |
| type                  | device_type NOT NULL         |                                                                   |
| brand_model           | text NOT NULL                |                                                                   |
| identifier_no         | text NOT NULL                | ทะเบียน/Serial (ค่าที่พิมพ์)                                            |
| identifier_normalized | text NOT NULL                | ตัวพิมพ์เล็ก ตัดช่องว่าง/ขีด — **INDEX** (ไม่ UNIQUE เพราะรถเปลี่ยนเจ้าของได้) |
| notes                 | text NULL                    |                                                                   |

---

## 5. repair DB

### repair_tickets

| คอลัมน์                                        | ชนิด                                      | หมายเหตุ                                                     |
| -------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| ticket_code                                  | text NOT NULL **UNIQUE**                 | `MW-yyMMdd-NNNN` (§8)                                       |
| public_token                                 | text NOT NULL **UNIQUE**                 | สุ่ม ≥ 128 bit (§9)                                           |
| customer_id, device_id                       | uuid NOT NULL                            | soft ref → customer service                                 |
| customer_name, customer_phone                | text NOT NULL                            | **snapshot** ตอนรับเครื่อง (portal/พิมพ์ใบโดยไม่ต้องเรียก customer) |
| device_type, device_label, device_identifier | text NOT NULL                            | **snapshot** เช่น `Honda Click 125i` / `1กข 1234`            |
| created_by                                   | uuid NOT NULL                            | soft ref → identity                                         |
| technician_id                                | uuid NULL                                | soft ref → identity                                         |
| technician_name                              | text NULL                                | snapshot ตอนมอบหมาย                                         |
| status                                       | ticket_status NOT NULL default `PENDING` | **INDEX**                                                   |
| issue_description                            | text NOT NULL                            |                                                             |
| diagnosis_notes                              | text NULL                                |                                                             |
| final_cost                                   | numeric(12,2) NULL                       | ตั้งตอนปิดงาน (ค่าเริ่มต้น = ผลรวมใบ APPROVED)                     |
| completed_at / delivered_at                  | timestamptz NULL                         |                                                             |

### repair_status_logs (append-only)

| คอลัมน์           | ชนิด                    | หมายเหตุ                                           |
| --------------- | ---------------------- | ------------------------------------------------- |
| ticket_id       | uuid FK NOT NULL       | INDEX (ticket_id, created_at)                     |
| old_status      | ticket_status NULL     | NULL = ตอนสร้าง                                    |
| new_status      | ticket_status NOT NULL |                                                   |
| actor_type      | actor_type NOT NULL    |                                                   |
| changed_by      | uuid NULL              | soft ref → identity (NULL เมื่อเป็น CUSTOMER/SYSTEM) |
| changed_by_name | text NULL              | snapshot                                          |
| remark          | text NULL              |                                                   |

### quotations

| คอลัมน์                         | ชนิด                                       | หมายเหตุ                                 |
| ----------------------------- | ----------------------------------------- | --------------------------------------- |
| ticket_id                     | uuid FK NOT NULL                          |                                         |
| version                       | int NOT NULL                              | **UNIQUE (ticket_id, version)**         |
| kind                          | quotation_kind NOT NULL                   |                                         |
| status                        | quotation_status NOT NULL default `DRAFT` |                                         |
| vat_rate                      | numeric(5,4) NOT NULL                     | snapshot เช่น `0.0700`                   |
| subtotal / vat_amount / total | numeric(12,2) NOT NULL                    | snapshot — คำนวณใน service              |
| sent_at / decided_at          | timestamptz NULL                          |                                         |
| approving_since               | timestamptz NULL                          | เวลาที่เข้า `APPROVING` (ให้ reconciler ใช้) |
| decision_note                 | text NULL                                 | เหตุผลที่ลูกค้าปฏิเสธ                         |
| created_by                    | uuid NOT NULL                             | soft ref                                |

**Constraint:** ใบที่ `SENT` หรือ `APPROVING` มีได้ไม่เกิน 1 ใบต่อ ticket → partial unique index `UNIQUE (ticket_id) WHERE status IN ('SENT','APPROVING')`

### quotation_items

| คอลัมน์        | ชนิด                                 | หมายเหตุ                                                                      |
| ------------ | ----------------------------------- | ---------------------------------------------------------------------------- |
| quotation_id | uuid FK NOT NULL ON DELETE CASCADE  |                                                                              |
| item_type    | item_type NOT NULL                  |                                                                              |
| part_id      | uuid NULL                           | soft ref → inventory; `CHECK ((item_type = 'PART') = (part_id IS NOT NULL))` |
| part_sku     | text NULL                           | snapshot                                                                     |
| description  | text NOT NULL                       | snapshot ชื่อ ณ เวลาทำใบ                                                       |
| quantity     | numeric(10,2) NOT NULL `CHECK > 0`  | ค่าแรงเป็นชั่วโมงได้; PART ต้องเป็นจำนวนเต็ม (เช็คใน service)                         |
| unit_price   | numeric(12,2) NOT NULL `CHECK >= 0` | **snapshot** ดึงจาก inventory ตอนบันทึกใบ — ไม่เชื่อราคาที่ client ส่ง                |
| line_total   | numeric(12,2) NOT NULL              |                                                                              |

### ticket_counters

| คอลัมน์   | ชนิด          | หมายเหตุ |
| ------- | ------------ | ------- |
| day     | date **PK**  |         |
| last_no | int NOT NULL |         |

---

## 6. inventory DB

### parts

| คอลัมน์         | ชนิด                                                 | หมายเหตุ                |
| ------------- | --------------------------------------------------- | ---------------------- |
| sku           | text NOT NULL **UNIQUE**                            |                        |
| name          | text NOT NULL                                       |                        |
| stock_qty     | int NOT NULL default 0 **`CHECK (stock_qty >= 0)`** | ตาข่ายชั้นสุดท้ายกันสต็อกติดลบ |
| reorder_level | int NOT NULL default 0                              |                        |
| unit_price    | numeric(12,2) NOT NULL `CHECK >= 0`                 | ราคาขายปัจจุบัน           |
| is_active     | boolean default true                                |                        |

### stock_movements (append-only ledger)

| คอลัมน์                    | ชนิด                             | หมายเหตุ                      |
| ------------------------ | ------------------------------- | ---------------------------- |
| part_id                  | uuid FK NOT NULL                | INDEX (part_id, created_at)  |
| delta                    | int NOT NULL `CHECK <> 0`       | บวก = เข้า, ลบ = ออก          |
| reason                   | stock_reason NOT NULL           |                              |
| deduction_id             | uuid FK → stock_deductions NULL | ผูกกับการตัดสต็อกจากการอนุมัติ      |
| ticket_id / quotation_id | uuid NULL                       | soft ref → repair (เพื่อสืบย้อน) |
| note                     | text NULL                       |                              |
| created_by               | uuid NULL                       | soft ref → identity          |

**Invariant:** `parts.stock_qty = SUM(stock_movements.delta)` ต่อ part — มี test ตรวจข้อนี้ ([07](07-testing-strategy.md))

### stock_deductions (ใหม่ — หัวใจของ idempotency)

| คอลัมน์                   | ชนิด                       | หมายเหตุ                                          |
| ----------------------- | ------------------------- | ------------------------------------------------ |
| idempotency_key         | text NOT NULL **UNIQUE**  | repair ส่ง `quotation:<quotationId>`              |
| ticket_id, quotation_id | uuid NOT NULL             | soft ref                                         |
| status                  | deduction_status NOT NULL | `DEDUCTED` → `RELEASED` (ถ้าคืนของ)                |
| items                   | jsonb NOT NULL            | `[{partId, quantity}]` ที่ตัดจริง (เก็บไว้ตอบซ้ำ/คืนของ) |

เรียกซ้ำด้วย key เดิม → คืนผลเดิม **ไม่ตัดซ้ำ** ([ADR-0004](adr/0004-stock-deduction.md))

---

## 7. media DB

### ticket_attachments

| คอลัมน์               | ชนิด                   | หมายเหตุ                                 |
| ------------------- | --------------------- | --------------------------------------- |
| ticket_id           | uuid NOT NULL         | soft ref → repair; INDEX                |
| storage_key         | text NOT NULL         | key ใน S3 (ไม่เก็บ URL)                   |
| content_type        | text NOT NULL         | `image/jpeg`, `image/png`, `image/webp` |
| size_bytes          | int NOT NULL          | จำกัดเช่น ≤ 5 MB                          |
| caption             | text NULL             |                                         |
| visible_to_customer | boolean default false |                                         |
| uploaded_by         | uuid NOT NULL         | soft ref → identity                     |

---

## 8. การออก `ticket_code` (กัน race condition) — repair

```sql
INSERT INTO ticket_counters (day, last_no) VALUES (current_date, 1)
ON CONFLICT (day) DO UPDATE SET last_no = ticket_counters.last_no + 1
RETURNING last_no;
```
ประกอบเป็น `MW-yyMMdd-` + เลข 4 หลัก — คำสั่งเดียวเป็น atomic จึงไม่ซ้ำแม้สร้างพร้อมกัน ใช้วันตามเขตเวลา `Asia/Bangkok`

## 9. `public_token`

สุ่ม ≥ 16 bytes จาก CSPRNG (`crypto.randomBytes`) เข้ารหัส base64url (≈ 22 ตัวอักษร) — **ห้ามใช้ ticket_code หรือ id เป็น token** QR ชี้ไปที่ `${WEB_URL}/track/${public_token}` ([ADR-0008](adr/0008-public-access-token.md))

## 10. Index ที่ต้องมี

| Service.ตาราง              | Index                                                                                                                 | รองรับ             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------- |
| customer.customers         | UNIQUE(phone_normalized)                                                                                              | FR-12             |
| customer.devices           | (identifier_normalized), (customer_id)                                                                                | FR-12             |
| repair.repair_tickets      | (status, created_at DESC), (technician_id, status), (device_id), (customer_id)                                        | FR-23, history    |
| repair.repair_status_logs  | (ticket_id, created_at)                                                                                               | timeline          |
| repair.quotations          | UNIQUE(ticket_id, version), partial UNIQUE(ticket_id) WHERE status IN ('SENT','APPROVING'), (status, approving_since) | FR-31, reconciler |
| inventory.stock_movements  | (part_id, created_at)                                                                                                 | ledger            |
| inventory.stock_deductions | UNIQUE(idempotency_key)                                                                                               | idempotency       |
| media.ticket_attachments   | (ticket_id)                                                                                                           |                   |

## 11. Consistency ข้าม service — สิ่งที่ต้องยอมรับ

| สถานการณ์                            | พฤติกรรม                                                                                         |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| ลูกค้าถูกแก้ชื่อ/เบอร์ ใน customer service | ticket เก่ายังแสดงค่าตอนรับเครื่อง (ตั้งใจ — เป็นหลักฐาน)                                                 |
| ticket อ้าง `device_id` ที่ถูกลบ        | ไม่มีการลบ device ที่มี ticket (customer ปฏิเสธการลบถ้าไม่แน่ใจ → ใช้การปิดใช้งาน); ticket มี snapshot อยู่แล้ว |
| user ถูกปิดใช้งาน                      | ชื่อใน snapshot ยังอยู่; gateway ไม่ให้ session ใหม่                                                    |
| ค่า `parts.unit_price` เปลี่ยน         | ใบที่สร้างแล้วไม่เปลี่ยน                                                                               |

## 12. นโยบายการลบข้อมูล

ไม่มี hard delete สำหรับ users, parts, tickets, customers ที่มีประวัติ (ใช้ `is_active` / `CANCELLED`) — ประวัติการเงินและสต็อกต้องคงอยู่ ลบได้เฉพาะ `quotation_items` ของใบ `DRAFT`

## 13. Seed data (`pnpm db:seed`)

ต้อง **สอดคล้องข้าม service** เพราะไม่มี FK คอยกัน: seed ของ service ที่ถูกอ้างถึงต้องใช้ UUID คงที่ (กำหนดเป็นค่าคงที่ใน `packages/contracts` หรือไฟล์ seed-ids) แล้ว service ที่อ้างถึงใช้ค่าเดียวกัน  
เนื้อหา: ผู้ใช้ 3 บทบาท, ลูกค้า ~10 ราย + อุปกรณ์ปนกัน, อะไหล่ ~30 รายการ (บางตัวใกล้หมด), ticket ครบทุกสถานะอย่างน้อยอย่างละ 1 ใบ รวมใบที่มี quotation `SENT` รอลูกค้าอนุมัติ
