# 04 · API Design

ภายนอกมองเห็นแค่ **gateway**: base path `/api/v1` (web เรียกผ่าน Next rewrite) · แต่ละ service มี `/docs` (Scalar) และ `/openapi.json` ของตัวเอง  
**Contract-first:** เจ้าของ endpoint เปิด PR แรกที่มีแค่ Zod schema ใน `packages/contracts/src/schemas/` + route stub ให้เพื่อนฝั่ง FE/service ที่เรียกใช้ก่อน แล้วค่อยเติม logic

## 1. Authentication & Authorization

- `POST /auth/login` (identity ผ่าน gateway) ตั้ง cookie `mw_session` (httpOnly, Secure ใน production, SameSite=Lax) ค่าเป็น JWT มี `sub` และ `role`
- **gateway** ตรวจ cookie ทุก request ที่ไม่ใช่ public แล้วออก internal JWT (อายุ 60 วินาที) ส่งต่อให้ service ([02 §6](02-architecture.md))
- แต่ละ service ตรวจ role ของ route ตัวเองด้วย `requireRole(...)` — ไม่เชื่อว่า gateway กรองให้แล้ว (defense in depth)
- Route `/public/*` **ไม่ใช้ cookie** — ใช้ `public_token` ใน path เท่านั้น

| ทรัพยากร                           | ADMIN |     STAFF     |      TECHNICIAN      |
| --------------------------------- | :---: | :-----------: | :------------------: |
| Users (จัดการ)                     |  ✅   |       —       |          —           |
| Customers / Devices               |  ✅   |      ✅       |     อ่านอย่างเดียว      |
| Tickets: สร้าง/มอบหมาย/ส่งมอบ       |  ✅   |      ✅       |          —           |
| Tickets: อ่าน                      |  ✅   |      ✅       |  เฉพาะที่ได้รับมอบหมาย   |
| Tickets: วินิจฉัย / เปลี่ยนสถานะงานซ่อม |  ✅   |      ✅       |  เฉพาะที่ได้รับมอบหมาย   |
| Quotations: สร้าง/แก้/ส่ง            |  ✅   |      ✅       | ร่างได้ (DRAFT) ส่งไม่ได้ |
| Parts: อ่าน                        |  ✅   |      ✅       |          ✅          |
| Parts: แก้/ปรับสต็อก                 |  ✅   | ✅ (รับของเข้า) |          —           |

## 2. Gateway Route Table

| Path (ภายนอก)                                                    | ไปที่                           | หมายเหตุ                                                     |
| ---------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------- |
| `/auth/*`, `/users/*`                                            | identity                      | `/auth/login` ไม่ต้องมี session                                |
| `/customers/*`, `/devices/*`                                     | customer                      |                                                             |
| `/tickets/*` (ยกเว้น `/tickets/:id/attachments`), `/quotations/*` | repair                        |                                                             |
| `/tickets/:id/attachments`                                       | media                         | gateway ตรวจสิทธิ์ ticket ก่อน (ถามรายละเอียด ticket จาก repair) |
| `/parts/*`                                                       | inventory                     |                                                             |
| `/public/tickets/:token`                                         | **gateway เอง (composition)** | repair + media (รูปที่เปิดให้ลูกค้าดู)                              |
| `/public/tickets/:token/quotation[/approve\|/reject]`            | repair                        | ไม่มี session; rate limit                                     |
| `/history?q=`                                                    | **gateway เอง (composition)** | customer (ค้น) → repair (ticket ตาม device_id)               |
| `/health`, `/health/all`                                         | gateway                       | `/health/all` รวมสถานะทุก service                            |
| `/internal/*`                                                    | ❌ **ไม่ route**               | เฉพาะ service ↔ service                                     |

## 3. Endpoints ต่อ Service (ภายนอก ผ่าน gateway)

### identity — _Owner: KumPong_

| Method   | Path           | Role   | คำอธิบาย                               |
| -------- | -------------- | ------ | ------------------------------------- |
| POST     | `/auth/login`  | public | email+password → set cookie           |
| POST     | `/auth/logout` | any    | ล้าง cookie                            |
| GET      | `/auth/me`     | any    | ผู้ใช้ปัจจุบัน                              |
| GET/POST | `/users`       | ADMIN  | list / สร้าง                           |
| PATCH    | `/users/:id`   | ADMIN  | แก้ชื่อ, role, is_active, reset password |

### customer — _Owner: qonnow_

| Method    | Path                     | คำอธิบาย                                          |
| --------- | ------------------------ | ------------------------------------------------ |
| GET       | `/customers?q=&page=`    | ค้นด้วยชื่อ/เบอร์                                     |
| POST      | `/customers`             | สร้าง (เบอร์ซ้ำ → `409 PHONE_EXISTS` พร้อมคืนลูกค้าเดิม) |
| GET/PATCH | `/customers/:id`         |                                                  |
| GET       | `/customers/:id/devices` |                                                  |
| POST      | `/devices`               | ลงทะเบียนอุปกรณ์                                    |

### repair — _Owner: KumPong_

| Method | Path                                      | คำอธิบาย                                                                                                                    |
| ------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/tickets?status=&technicianId=&q=&page=` | list                                                                                                                       |
| POST   | `/tickets`                                | body `{deviceId, issueDescription}` → repair เรียก customer ดึง snapshot → ได้ `ticket_code`, `public_token`, สถานะ `PENDING` |
| GET    | `/tickets/:id`                            | รายละเอียด + quotations (รูปแนบ gateway ประกอบให้)                                                                            |
| PATCH  | `/tickets/:id`                            | แก้ `diagnosis_notes`, `technician_id`, `issue_description`                                                                 |
| POST   | `/tickets/:id/status`                     | body `{ to, remark? }` — ตรวจตาม §5                                                                                        |
| GET    | `/tickets/:id/logs`                       | timeline ภายใน                                                                                                             |
| POST   | `/tickets/:id/quotations`                 | สร้าง DRAFT (version = ล่าสุด+1)                                                                                              |
| GET    | `/quotations/:id`                         |                                                                                                                            |
| PUT    | `/quotations/:id`                         | แทนที่รายการทั้งชุด (เฉพาะ DRAFT); body ส่งแค่ `{partId, quantity}` / ค่าแรง — **ราคาดึงจาก inventory เอง**                         |
| POST   | `/quotations/:id/send`                    | DRAFT → SENT, ticket → `WAITING_APPROVAL`, คืนลิงก์ลูกค้า; เตือนถ้าสต็อกไม่พอ                                                       |

### inventory — _Owner: qonnow_

| Method | Path                           | คำอธิบาย                                                        |
| ------ | ------------------------------ | -------------------------------------------------------------- |
| GET    | `/parts?q=&lowStock=true`      |                                                                |
| POST   | `/parts`                       |                                                                |
| PATCH  | `/parts/:id`                   | แก้ชื่อ/ราคา/reorder_level (**ไม่แก้ stock_qty ตรงๆ**)              |
| POST   | `/parts/:id/stock-adjustments` | `{ delta, reason, note }` → movement + อัปเดตสต็อกใน transaction |
| GET    | `/parts/:id/movements`         | ledger                                                         |

### media — _Owner: SaBo4K_

| Method | Path                       | คำอธิบาย                                                    |
| ------ | -------------------------- | ---------------------------------------------------------- |
| POST   | `/tickets/:id/attachments` | อัปโหลดรูป (`multipart/form-data`, ตรวจ magic bytes, ≤ 5 MB) |
| GET    | `/tickets/:id/attachments` | รายการ + presigned URL อายุสั้น (staff เห็นทุกรูป)               |
| PATCH  | `/attachments/:id`         | แก้ caption / `visible_to_customer`                         |

### Public (ไม่ต้องล็อกอิน) — _API: KumPong · UI: SaBo4K_

| Method | Path                                       | ใครตอบ         | คำอธิบาย                                                                   |
| ------ | ------------------------------------------ | -------------- | ------------------------------------------------------------------------- |
| GET    | `/public/tickets/:token`                   | gateway ประกอบ | สถานะ + timeline + ข้อมูลอุปกรณ์ (mask PII) + รูปที่เปิดให้ดู                       |
| GET    | `/public/tickets/:token/quotation`         | repair         | ใบ `SENT`/`APPROVING` ปัจจุบัน                                               |
| POST   | `/public/tickets/:token/quotation/approve` | repair         | เริ่ม saga §4 → `200 {status:"IN_PROGRESS"}` หรือ `202 {status:"APPROVING"}` |
| POST   | `/public/tickets/:token/quotation/reject`  | repair         | `{ reason? }` → quotation REJECTED, ticket → `DIAGNOSING`                 |

### Composition ที่ gateway

| Endpoint                     | ขั้นตอน                                                                                                                           | ถ้า service ย่อยล่ม                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `GET /history?q=`            | 1) customer `GET /internal/search?q=` → ลูกค้า+อุปกรณ์ที่ตรง 2) repair `GET /internal/tickets?deviceIds=...` → ticket ย้อนหลัง 3) รวมผล | customer ล่ม → 503; repair ล่ม → คืนลูกค้า+อุปกรณ์พร้อมธง `ticketsUnavailable` |
| `GET /public/tickets/:token` | 1) repair `GET /internal/public/tickets/:token` 2) media `GET /internal/media?ticketId=&visible=true`                           | media ล่ม → คืนโดยไม่มีรูป                                                  |

## 4. Internal API (service ↔ service, ไม่ผ่าน gateway)

ทุก call ต้องแนบ internal JWT (ตรวจ `iss` ตามตาราง)

| Provider  | Endpoint                                                                   | เรียกโดย | ใช้ทำอะไร                                                                       | Idempotent |
| --------- | -------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------ | :--------: |
| customer  | `GET /internal/devices/:id`                                                | repair  | ได้ device + customer สำหรับ snapshot ตอนสร้าง ticket                             |  ✅ (อ่าน)  |
| customer  | `GET /internal/search?q=`                                                  | gateway | ค้นลูกค้า/อุปกรณ์ (history)                                                         |     ✅     |
| inventory | `GET /internal/parts?ids=`                                                 | repair  | ชื่อ/SKU/ราคาปัจจุบัน สำหรับ snapshot ในใบ                                           |     ✅     |
| inventory | `POST /internal/stock/check`                                               | repair  | ตรวจสต็อกพอไหมตอน `send` (เตือนเฉยๆ ไม่จอง)                                       |     ✅     |
| inventory | `POST /internal/stock/deductions`                                          | repair  | **ตัดสต็อกของใบที่อนุมัติ** — body `{idempotencyKey, ticketId, quotationId, items[]}` | ✅ ด้วย key |
| inventory | `POST /internal/stock/deductions/:key/release`                             | repair  | คืนสต็อก (สำรอง ใช้เมื่อ Q1 ตัดสินใจให้ยกเลิกหลังตัดได้)                                   |     ✅     |
| repair    | `GET /internal/tickets?deviceIds=` · `GET /internal/public/tickets/:token` | gateway | history / portal                                                               |     ✅     |
| repair    | `GET /internal/tickets/:id/summary`                                        | gateway | ตรวจสิทธิ์ ticket ก่อนส่งต่อไป media                                                 |     ✅     |
| media     | `GET /internal/media?ticketId=&visible=`                                   | gateway | รายการรูป + presigned URL                                                       |     ✅     |

## 5. Saga การอนุมัติ (หัวใจของระบบ)

เดิม (monolith) ทำใน DB transaction เดียว ตอนนี้ quotation/ticket อยู่ **repair DB** ส่วนสต็อกอยู่ **inventory DB** → ไม่มี transaction ร่วม จึงใช้ **orchestrated saga** โดย repair เป็นผู้ควบคุม และ inventory เป็น **idempotent** ([ADR-0004](adr/0004-stock-deduction.md))

```mermaid
sequenceDiagram
  participant C as Customer
  participant R as repair
  participant RD as repair DB
  participant I as inventory
  participant ID as inventory DB
  C->>R: POST /public/tickets/:token/quotation/approve
  R->>RD: TX1: UPDATE quotations SET status='APPROVING', approving_since=now()<br/>WHERE id=? AND status='SENT'  (0 แถว → ตอบตามสถานะปัจจุบัน)
  R->>I: POST /internal/stock/deductions {idempotencyKey: quotation:<id>, items}
  I->>ID: TX: INSERT stock_deductions (unique key) → ตัดทุกรายการ<br/>UPDATE parts SET stock_qty = stock_qty - q WHERE stock_qty >= q<br/>+ INSERT stock_movements
  alt ตัดสำเร็จ (หรือ key เดิมเคยสำเร็จแล้ว)
    I-->>R: 200 {status: DEDUCTED}
    R->>RD: TX2: quotation=APPROVED, ticket=IN_PROGRESS, INSERT status_log (actor=CUSTOMER)
    R-->>C: 200 {status: IN_PROGRESS}
  else สต็อกไม่พอ
    I-->>R: 409 INSUFFICIENT_STOCK (rollback ใน inventory ทั้งหมด)
    R->>RD: TX2': quotation กลับเป็น SENT (บันทึก stock_issue)
    R-->>C: 409 INSUFFICIENT_STOCK
  else inventory ไม่ตอบ / timeout / 5xx
    R-->>C: 202 {status: APPROVING}
    Note over R,RD: ปล่อยค้างที่ APPROVING — reconciler จัดการต่อ
  end
```

**Reconciler** (job ใน repair ทุก `APPROVAL_RECONCILE_INTERVAL_SECONDS` วินาที): หา quotation ที่ `APPROVING` นานกว่า `APPROVAL_STUCK_AFTER_SECONDS` แล้ว **เรียก deductions ซ้ำด้วย key เดิม** → inventory คืนผลเดิม (ไม่ตัดซ้ำ) → repair ทำ TX2 หรือ TX2' ให้จบ

| เหตุการณ์ที่ต้องรอดได้                       | ทำไมรอด                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| ลูกค้ากดอนุมัติซ้ำ/สองแท็บ                    | TX1 มี guard `status='SENT'`; การเรียก inventory ใช้ key เดิม                     |
| repair ตายหลัง inventory ตัดแล้วแต่ก่อน TX2 | ใบค้าง `APPROVING` → reconciler เรียกซ้ำ → ได้ `DEDUCTED` เดิม → จบ TX2            |
| inventory ตัดแล้วแต่ตอบไม่ทัน (timeout)     | เหมือนข้อบน                                                                     |
| สต็อกไม่พอ                               | inventory rollback ทั้งก้อน ไม่มีการตัดครึ่งๆ กลางๆ                                   |
| ปรับสต็อกด้วยมือพร้อมกับการตัด                | `UPDATE ... WHERE stock_qty >= q` เป็น atomic ต่อแถว + `CHECK (stock_qty >= 0)` |

**ฝั่ง portal:** ถ้าได้ `202 APPROVING` ให้แสดง "กำลังยืนยันการอนุมัติ" แล้ว poll `GET /public/tickets/:token` จนสถานะเปลี่ยน  
**ฝั่ง staff:** ใบที่ `APPROVING` นานเกินปกติ หรือถูกตีกลับด้วยสต็อกไม่พอ ต้องเห็นเป็นแจ้งเตือนในหน้า ticket (Open Question Q2)

## 6. Ticket State Machine

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> DIAGNOSING
  PENDING --> CANCELLED
  DIAGNOSING --> WAITING_APPROVAL: ส่งใบเสนอราคา
  DIAGNOSING --> CANCELLED
  WAITING_APPROVAL --> IN_PROGRESS: ลูกค้าอนุมัติ (saga สำเร็จ)
  WAITING_APPROVAL --> DIAGNOSING: ลูกค้าปฏิเสธ / แก้ใบใหม่
  WAITING_APPROVAL --> CANCELLED
  IN_PROGRESS --> WAITING_APPROVAL: พบงานเพิ่ม (ใบ ADDITIONAL)
  IN_PROGRESS --> COMPLETED
  COMPLETED --> DELIVERED
  DELIVERED --> [*]
  CANCELLED --> [*]
```

(ticket ไม่มีสถานะ `APPROVING` — ระหว่าง saga ticket ยังเป็น `WAITING_APPROVAL`; สถานะย่อยอยู่ที่ใบเสนอราคา)

| จาก \ ไป                       | ผู้ทำได้                                                                        | เงื่อนไขเพิ่ม                                         |
| ------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------- |
| PENDING → DIAGNOSING           | STAFF, ADMIN, ช่างที่ได้รับมอบหมาย                                                | ต้องมี `technician_id`                              |
| DIAGNOSING → WAITING_APPROVAL  | เฉพาะผ่าน `POST /quotations/:id/send`                                         | ต้องมีใบ `SENT`                                     |
| WAITING_APPROVAL → IN_PROGRESS | **ลูกค้า** ผ่าน saga §5 (หรือ STAFF/ADMIN กดแทนพร้อม remark — ก็ต้องวิ่ง saga เดียวกัน) | stock พอ, ใบเป็น `SENT`                            |
| WAITING_APPROVAL → DIAGNOSING  | ลูกค้า (ปฏิเสธ) หรือ STAFF                                                       | ใบ SENT → `REJECTED`/`SUPERSEDED`                 |
| IN_PROGRESS → COMPLETED        | ช่าง, STAFF, ADMIN                                                            |                                                   |
| COMPLETED → DELIVERED          | STAFF, ADMIN                                                                 | ตั้ง `final_cost`                                   |
| → CANCELLED                    | STAFF, ADMIN                                                                 | ต้องใส่ remark; **ทำได้เฉพาะก่อน IN_PROGRESS** (ดู Q1) |

ตารางนี้อยู่ในรูป **data** ใน `packages/contracts` (`TICKET_TRANSITIONS`) ให้ repair และ web ใช้ตัวเดียวกัน

## 7. Error Envelope & Codes

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "อะไหล่ไม่พอ",
    "details": { "partId": "..." },
    "requestId": "..."
  }
}
```

| HTTP | code                                                                                    | ความหมาย                                                   |
| ---- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`                                                                      | Zod ไม่ผ่าน (`details` = รายการ field)                       |
| 401  | `UNAUTHENTICATED`                                                                       | ไม่มี/หมดอายุ session หรือ internal JWT ไม่ถูกต้อง                |
| 403  | `FORBIDDEN`                                                                             | role ไม่พอ / `iss` ของ internal JWT ไม่ได้รับอนุญาต             |
| 404  | `NOT_FOUND`                                                                             | รวมกรณี public token ผิด                                     |
| 409  | `INVALID_TRANSITION` / `INSUFFICIENT_STOCK` / `PHONE_EXISTS` / `QUOTATION_NOT_EDITABLE` | ขัดกับสถานะปัจจุบัน                                             |
| 429  | `RATE_LIMITED`                                                                          | ยิงถี่เกิน                                                     |
| 502  | `UPSTREAM_ERROR`                                                                        | service ปลายทางตอบผิดรูปแบบ/5xx                              |
| 503  | `UPSTREAM_UNAVAILABLE`                                                                  | เรียก service ปลายทางไม่ได้/timeout (`details.service` ระบุชื่อ) |
| 500  | `INTERNAL_ERROR`                                                                        | ห้ามหลุด stack trace ออกไป                                   |

`service-client` แปลง error ของ service ปลายทางเป็น `AppError` ให้อัตโนมัติ และ `requestId` ติดไปกับทุก error เพื่อไล่ log ข้าม service ได้

## 8. ข้อตกลงอื่นๆ

- Pagination: `?page=1&pageSize=20` → `{ data: [], page, pageSize, total }`
- เงินใน JSON เป็น **string ทศนิยม 2 ตำแหน่ง** (`"1250.00"`)
- วันเวลาเป็น ISO-8601 UTC
- Rate limit (MVP, ที่ gateway): `/auth/login` 10 ครั้ง/นาที/IP, `/public/*` 60 ครั้ง/นาที/IP
- Timeout ข้าม service 3 วินาที (ปรับได้ต่อ endpoint), retry สูงสุด 2 ครั้งเฉพาะ GET และ endpoint ที่ idempotent ด้วย key

## 9. Open Questions

| #   | คำถาม                                  | ค่าเริ่มต้นที่ใช้ไปก่อน                                                  | ตัดสินใจภายใน |
| --- | -------------------------------------- | ---------------------------------------------------------------- | ----------- |
| Q1  | ยกเลิกงานหลังตัดสต็อกแล้วต้องคืนสต็อกอย่างไร    | ไม่อนุญาตให้ยกเลิกหลัง IN_PROGRESS (มี `release` ใน inventory เตรียมไว้) | Sprint 4    |
| Q2  | อนุมัติแล้วสต็อกไม่พอ UX ควรเป็นอย่างไร        | ตีกลับใบเป็น SENT + แจ้งลูกค้าว่าร้านกำลังตรวจสอบ + ขึ้นแจ้งเตือนหน้า staff    | Sprint 4    |
| Q3  | ต้องการ OTP/ยืนยันเบอร์ก่อนอนุมัติไหม          | ไม่ — token ลับพอสำหรับ MVP                                         | Sprint 5    |
| Q4  | ใบเสนอราคามีวันหมดอายุไหม                 | ไม่มี                                                              | Sprint 5    |
| Q5  | ถ้าจะเลิกแชร์ secret HS256 ระหว่าง service | ใช้ HS256 ใน MVP; พิจารณา ES256 ภายหลัง                             | หลัง M2      |
