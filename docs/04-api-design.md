# 04 · API Design

ภายนอกมองเห็นแค่ **gateway**: base path `/api/v1` (web เรียกผ่าน Next rewrite) · แต่ละ service มี `/docs` (Scalar) และ `/openapi.json` ของตัวเอง เปิดดูได้โดยไม่ต้องมี JWT เฉพาะตอน dev ใน `NODE_ENV=production` ตอบ 404  
**Contract-first:** เจ้าของ endpoint เปิด PR แรกที่มีแค่ Zod schema ใน `packages/contracts/src/schemas/` + route stub ให้เพื่อนฝั่ง FE/service ที่เรียกใช้ก่อน แล้วค่อยเติม logic

## 1. Authentication & Authorization

- `POST /auth/login` (identity ผ่าน gateway) ตั้ง cookie `mw_session` (httpOnly, Secure ใน production, SameSite=Lax) ค่าเป็น JWT มี `sub`, `role` และ `exp` อายุ **8 ชั่วโมง** เท่ากับ `Max-Age` ของ cookie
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

| Path (ภายนอก)                                                    | ไปที่                           | หมายเหตุ                                                                                                               |
| ---------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `/auth/*`, `/users/*`                                            | identity                      | `/auth/login` ไม่ต้องมี session                                                                                          |
| `/customers/*`, `/devices/*`                                     | customer                      |                                                                                                                       |
| `/tickets/*` (ยกเว้น `/tickets/:id/attachments`), `/quotations/*` | repair                        |                                                                                                                       |
| `/tickets/:id/attachments`, `/attachments/*`                     | media                         | gateway ตรวจสิทธิ์ ticket ก่อน (ถามรายละเอียด ticket จาก repair) · **ชั่วคราว:** ยังไม่มีการถาม จึงตอบ `403` ให้ TECHNICIAN ทุกกรณี |
| `/parts/*`                                                       | inventory                     |                                                                                                                       |
| `/public/tickets/:token`                                         | **gateway เอง (composition)** | repair + media (รูปที่เปิดให้ลูกค้าดู)                                                                                        |
| `/public/tickets/:token/quotation[/approve\|/reject]`            | repair                        | ไม่มี session; rate limit                                                                                               |
| `/history?q=`                                                    | **gateway เอง (composition)** | customer (ค้น) → repair (ticket ตาม device_id)                                                                         |
| `/health`, `/health/all`                                         | gateway                       | `/health/all` รวมสถานะทุก service                                                                                      |
| `/internal/*`                                                    | ❌ **ไม่ route**               | เฉพาะ service ↔ service                                                                                               |

## 3. Endpoints ต่อ Service (ภายนอก ผ่าน gateway)

### identity — _Owner: KumPong_

| Method   | Path           | Role   | คำอธิบาย                               |
| -------- | -------------- | ------ | ------------------------------------- |
| POST     | `/auth/login`  | public | email+password → set cookie           |
| POST     | `/auth/logout` | any    | ล้าง cookie                            |
| GET      | `/auth/me`     | any    | ผู้ใช้ปัจจุบัน                              |
| GET/POST | `/users`       | ADMIN  | list / สร้าง                           |
| PATCH    | `/users/:id`   | ADMIN  | แก้ชื่อ, role, is_active, reset password |

Schema อยู่ใน `packages/contracts/src/schemas/auth.ts`

- `/auth/login` และ `/auth/me` ตอบ 200 เป็น `{id, name, email, role}` ไม่ห่อด้วย `data`; `/auth/logout` ตอบ 204 ไม่มี body
- `/users` ใช้ `{id, name, email, role, isActive, createdAt, updatedAt}`; `GET` แบ่งหน้าตาม §8 โดย `pageSize` ไม่เกิน 100; `POST` ตอบ 201
- **ไม่มีฟิลด์เกี่ยวกับรหัสผ่านใน response ใดๆ**
- รหัสผ่านตอนสร้าง user และ reset ยาว 8–128 ตัวอักษร ส่วน login ตรวจแค่ไม่ว่าง เพื่อให้รหัสผิดทุกแบบได้ 401 เหมือนกัน
- `/auth/login`: email ไม่ถูก, รหัสผ่านผิด และผู้ใช้ถูกปิดใช้งาน ตอบ `401 UNAUTHENTICATED` ข้อความเดียวกัน ห้ามบอกว่าฝั่งไหนผิด
- `/auth/me`: ผู้ใช้ถูกปิดใช้งานระหว่างที่ session ยังไม่หมดอายุ ตอบ `403 FORBIDDEN` ห้ามตอบ 401 เพราะ gateway จะแปลงเป็น 502 (§7) เมื่อ web ได้ 403 จาก path นี้ ให้เรียก `/auth/logout` แล้วพาไปหน้า login
- `/auth/logout` ไม่ตรวจว่าผู้ใช้ถูกปิดใช้งานหรือไม่ เพื่อให้ล้าง cookie ได้เสมอเมื่อ session ยังไม่หมดอายุ
- **ข้อจำกัด:** การปิดใช้งานไม่ได้ตัด session เดิมทันที path อื่นยังใช้ได้จน cookie หมดอายุ (ไม่เกิน 8 ชั่วโมง) เพราะ gateway ตรวจแค่ cookie ไม่ได้ถาม identity
- email แปลงเป็นตัวพิมพ์เล็กก่อนใช้; สร้างด้วย email ที่มีอยู่แล้ว → `409 EMAIL_EXISTS`; `PATCH` แก้ email ไม่ได้ และต้องมีอย่างน้อย 1 ฟิลด์

### customer — _Owner: qonnow_

| Method    | Path                     | คำอธิบาย                                          |
| --------- | ------------------------ | ------------------------------------------------ |
| GET       | `/customers?q=&page=`    | ค้นด้วยชื่อ/เบอร์                                     |
| POST      | `/customers`             | สร้าง (เบอร์ซ้ำ → `409 PHONE_EXISTS` พร้อมคืนลูกค้าเดิม) |
| GET/PATCH | `/customers/:id`         |                                                  |
| GET       | `/customers/:id/devices` |                                                  |
| POST      | `/devices`               | ลงทะเบียนอุปกรณ์                                    |

Schema อยู่ใน `packages/contracts/src/schemas/customer.ts`

- ลูกค้าเป็น `{id, name, phone, lineId, createdAt, updatedAt}` และอุปกรณ์เป็น `{id, customerId, type, brandModel, identifierNo, notes, createdAt, updatedAt}` ไม่ห่อด้วย `data`; `lineId` และ `notes` เป็น null ได้
- `GET /customers` แบ่งหน้าตาม §8 โดย `pageSize` ไม่เกิน 100 และ `q` ว่างแปลว่าไม่กรอง; `GET /customers/:id/devices` ตอบ `{data: []}` ไม่แบ่งหน้า
- `POST` ตอบ 201; `POST /devices` ที่ไม่พบลูกค้าได้ `404 NOT_FOUND`
- เบอร์ต้องเป็นเบอร์ไทย 9–10 หลัก พิมพ์มีขีด ช่องว่าง วงเล็บ หรือ `+66` ได้ และคืนตามที่พิมพ์
- เบอร์ซ้ำทั้งตอนสร้างและแก้ไขได้ `409 PHONE_EXISTS` โดย `details` เป็น `{customer: {id, name, phone}}` ของลูกค้าเดิม
- `PATCH` ต้องมีอย่างน้อย 1 ฟิลด์ และส่ง `lineId: null` เพื่อล้างค่า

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

### รายละเอียด request/response

Schema จริงอยู่ใน `packages/contracts/src/schemas/internal.ts` (รายการทั้งหมดดูที่ `INTERNAL_ENDPOINTS`) — ถ้าแก้ schema ให้แก้หัวข้อนี้ใน PR เดียวกัน

**กติการ่วม**

- `id` ทุกตัวเป็น UUID ที่ถูกรูปแบบตาม RFC 9562 ค่าคงที่ใน seed จึงต้องเป็นแบบ `00000000-0000-4000-8000-000000000001` (แบบ `11111111-1111-1111-1111-111111111111` ไม่ผ่าน)
- `ids` และ `deviceIds` คั่นด้วย comma ไม่มีช่องว่าง ต้องมีอย่างน้อย 1 ตัว — ตอบเฉพาะตัวที่พบ **id ที่ไม่พบไม่ใช่ error** และไม่พบเลยได้ `200` พร้อม `data: []`
- เงินและวันเวลาเป็นไปตาม §8 (`"1250.00"`, `"2026-01-31T08:00:00Z"`)
- field ที่เขียนว่า _null ได้_ ต้องส่งมาเสมอ ห้ามละ
- Error ที่ทุก endpoint ตอบได้: `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `500 INTERNAL_ERROR` (รูปแบบตาม §7)

**customer** — _ผู้ให้บริการ: qonnow_

| Endpoint                    | Request            | Response `200`                                                                                      | Error เพิ่ม       |
| --------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- | --------------- |
| `GET /internal/devices/:id` | path `id`          | `{id, type, brandModel, identifierNo, customer: {id, name, phone}}`                                 | `404 NOT_FOUND` |
| `GET /internal/search`      | query `q` (ห้ามว่าง) | `{data: [{id, name, phone, devices: [{id, type, brandModel, identifierNo}]}]}` ไม่พบเลยได้ `data: []` | —               |

**inventory** — _ผู้ให้บริการ: qonnow_

| Endpoint                                       | Request                                                                     | Response `200`                                              | Error เพิ่ม                |
| ---------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------ |
| `GET /internal/parts`                          | query `ids`                                                                 | `{data: [{id, sku, name, unitPrice, isActive}]}`            | —                        |
| `POST /internal/stock/check`                   | body `{items: [{partId, quantity}]}`                                        | `{sufficient, shortages: [{partId, requested, available}]}` | —                        |
| `POST /internal/stock/deductions`              | body `{idempotencyKey, ticketId, quotationId, items: [{partId, quantity}]}` | `{status}`                                                  | `409 INSUFFICIENT_STOCK` |
| `POST /internal/stock/deductions/:key/release` | path `key` (encode เป็น URL) ไม่มี body                                        | `{status}`                                                  | `404 NOT_FOUND`          |

- `items` ต้องมีอย่างน้อย 1 รายการ และ `quantity` เป็นจำนวนเต็มมากกว่า 0; `partId` เดียวกันอาจมาหลายแถว **ให้รวมจำนวนก่อนเทียบสต็อก**
- `idempotencyKey` และ `key` เป็น `quotation:<quotationId>` และใน deductions ต้องตรงกับ `quotationId` ใน body
- `stock/check` ตอบ `200` เสมอแม้ของไม่พอ เพราะเป็นแค่การเตือน ไม่จอง — `shortages` มีเฉพาะตัวที่ไม่พอ และเป็น `[]` เมื่อ `sufficient` เป็น `true`; part ที่ไม่พบให้นับว่า `available` เป็น 0
- `status` ของทั้ง deductions และ release เป็น `deduction_status` (`DEDUCTED` | `RELEASED`)
- deductions สำเร็จหรือเรียกซ้ำด้วย key เดิมได้ `DEDUCTED`; **ถ้า key นั้นถูก release ไปแล้วได้ `200 {status: "RELEASED"}`** ไม่ตัดซ้ำและไม่มี error code ใหม่ — repair จึง**ต้องอนุมัติใบเฉพาะเมื่อได้ `DEDUCTED`** ห้ามดูแค่ HTTP 200
- `release` สำเร็จหรือเรียกซ้ำได้ `RELEASED` ไม่คืนของซ้ำ

**repair** — _ผู้ให้บริการ: KumPong_

| Endpoint                              | Request           | Response `200`                                                                                                                      | Error เพิ่ม       |
| ------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `GET /internal/tickets`               | query `deviceIds` | `{data: [{id, ticketCode, deviceId, status, issueDescription, finalCost, createdAt, completedAt, deliveredAt}]}`                    | —               |
| `GET /internal/public/tickets/:token` | path `token`      | `{ticketId, ticketCode, status, customerPhone, device: {type, label, identifier}, timeline: [{status, at}], activeQuotationStatus}` | `404 NOT_FOUND` |
| `GET /internal/tickets/:id/summary`   | path `id`         | `{id, status, technicianId}`                                                                                                        | `404 NOT_FOUND` |

- `finalCost`, `completedAt`, `deliveredAt`, `technicianId` และ `activeQuotationStatus` null ได้
- `ticketId` ใน public มีไว้ให้ gateway เรียก media ต่อ **gateway ต้องตัดออกก่อนตอบลูกค้า**
- **การ mask ทำที่ repair** ก่อนส่งออก: `customerPhone` เป็นรูปแบบ `081-xxx-5678` และ `identifier` (ทะเบียน/Serial) มีเฉพาะ 4 ตัวท้ายหลังตัดช่องว่างและขีด — schema ไม่รับค่าดิบ ส่วน `devices/:id` และ `search` ที่ใช้ฝั่ง staff ส่งค่าดิบ
- `activeQuotationStatus` เป็น `SENT`, `APPROVING` หรือ null — portal ต้องใช้ค่านี้ตอน poll เพราะเมื่อสต็อกไม่พอ ใบกลับเป็น `SENT` แต่สถานะ ticket ไม่เปลี่ยน (§5)

**media** — _ผู้ให้บริการ: SaBo4K_

| Endpoint              | Request                                                   | Response `200`                                                            | Error เพิ่ม |
| --------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- | --------- |
| `GET /internal/media` | query `ticketId`, `visible` (`true`/`false`, ไม่ส่ง = ทุกรูป) | `{data: [{id, url, contentType, caption, visibleToCustomer, createdAt}]}` | —         |

- `url` เป็น presigned URL; `contentType` เป็น `image/jpeg`, `image/png` หรือ `image/webp`; `caption` null ได้
- media ไม่รู้ว่า ticket มีจริงไหม ticket ที่ไม่มีรูปหรือไม่มีอยู่จึงได้ `data: []`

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

**Reconciler** (job ใน repair ทุก `APPROVAL_RECONCILE_INTERVAL_SECONDS` วินาที): หา quotation ที่ `APPROVING` นานกว่า `APPROVAL_STUCK_AFTER_SECONDS` แล้ว **เรียก deductions ซ้ำด้วย key เดิม** → inventory คืนผลเดิม (ไม่ตัดซ้ำ) → repair ทำ TX2 หรือ TX2' ให้จบ (ทำ TX2 เฉพาะเมื่อ `status` เป็น `DEDUCTED`)

| เหตุการณ์ที่ต้องรอดได้                       | ทำไมรอด                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| ลูกค้ากดอนุมัติซ้ำ/สองแท็บ                    | TX1 มี guard `status='SENT'`; การเรียก inventory ใช้ key เดิม                     |
| repair ตายหลัง inventory ตัดแล้วแต่ก่อน TX2 | ใบค้าง `APPROVING` → reconciler เรียกซ้ำ → ได้ `DEDUCTED` เดิม → จบ TX2            |
| inventory ตัดแล้วแต่ตอบไม่ทัน (timeout)     | เหมือนข้อบน                                                                     |
| สต็อกไม่พอ                               | inventory rollback ทั้งก้อน ไม่มีการตัดครึ่งๆ กลางๆ                                   |
| ปรับสต็อกด้วยมือพร้อมกับการตัด                | `UPDATE ... WHERE stock_qty >= q` เป็น atomic ต่อแถว + `CHECK (stock_qty >= 0)` |

**ฝั่ง portal:** ถ้าได้ `202 APPROVING` ให้แสดง "กำลังยืนยันการอนุมัติ" แล้ว poll `GET /public/tickets/:token` จน `status` หรือ `activeQuotationStatus` เปลี่ยน  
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

| HTTP | code                                                                                                     | ความหมาย                                                                   |
| ---- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`                                                                                       | Zod ไม่ผ่าน หรืออ่าน body ไม่ได้ (รูปแบบ `details` อยู่ใต้ตาราง)                     |
| 401  | `UNAUTHENTICATED`                                                                                        | ไม่มี/หมดอายุ session หรือ internal JWT ไม่ถูกต้อง                                |
| 403  | `FORBIDDEN`                                                                                              | role ไม่พอ / `iss` ของ internal JWT ไม่ได้รับอนุญาต / ผู้ใช้ถูกปิดใช้งาน (`/auth/me`) |
| 404  | `NOT_FOUND`                                                                                              | รวมกรณี public token ผิด                                                     |
| 409  | `INVALID_TRANSITION` / `INSUFFICIENT_STOCK` / `PHONE_EXISTS` / `EMAIL_EXISTS` / `QUOTATION_NOT_EDITABLE` | ขัดกับสถานะปัจจุบัน                                                             |
| 429  | `RATE_LIMITED`                                                                                           | ยิงถี่เกิน                                                                     |
| 502  | `UPSTREAM_ERROR`                                                                                         | service ปลายทางตอบผิดรูปแบบ/5xx                                              |
| 503  | `UPSTREAM_UNAVAILABLE`                                                                                   | เรียก service ปลายทางไม่ได้/timeout (`details.service` ระบุชื่อ)                 |
| 500  | `INTERNAL_ERROR`                                                                                         | ห้ามหลุด stack trace ออกไป                                                   |

**`details` ของ `VALIDATION_ERROR`**

- ไม่ผ่าน schema: array ของ `{in, path, message}` เช่น `[{"in": "json", "path": "items.0.quantity", "message": "..."}]` โดย `in` เป็น `json`, `query`, `param`, `header`, `form` หรือ `cookie` และไม่มีค่าที่ผู้ใช้ส่งมา
- อ่าน body ไม่ได้: `{reason}` เป็น `malformed_request` (เช่น JSON เสีย), `unsupported_media_type`, `payload_too_large` หรือ `unprocessable`

**Error จาก service ปลายทาง** — `service-client` แปลงเป็น `AppError` ให้อัตโนมัติ และ `requestId` ติดไปกับทุก error เพื่อไล่ log ข้าม service ได้

| ปลายทางตอบ                                                                                                                           | ผู้เรียกได้                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 404/409 ที่เป็น envelope และ code เป็น `NOT_FOUND`, `INVALID_TRANSITION`, `INSUFFICIENT_STOCK`, `PHONE_EXISTS`, `QUOTATION_NOT_EDITABLE` | code, message และ `details` เดิม                                  |
| 4xx อื่น (รวม 400/401/403/429)                                                                                                         | `UPSTREAM_ERROR` `{service, upstreamStatus, upstreamCode?}`      |
| 5xx                                                                                                                                  | `UPSTREAM_ERROR` `{service, upstreamStatus}`                     |
| 2xx แต่ body ผิด schema                                                                                                                | `UPSTREAM_ERROR` `{service, reason: "invalid_response"}`         |
| ต่อไม่ได้/timeout                                                                                                                       | `UPSTREAM_UNAVAILABLE` `{service, reason: "network"\|"timeout"}` |

400/401/403 จากปลายทางไม่ถูกส่งต่อ เพราะเป็นความผิดระหว่าง service (เช่น secret ไม่ตรง) ไม่ใช่ความผิดของผู้ใช้

**Error ที่ gateway ส่งให้ web** — gateway ไม่ได้ใช้ `service-client` แต่ส่ง status และ body ของ service ต่อตามเดิม ยกเว้นสองกรณี

| เหตุการณ์                           | web ได้                                                                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| service ตอบ 401 ให้ path ที่ต้องล็อกอิน | `502 UPSTREAM_ERROR` `{service, upstreamStatus: 401}` เพราะ session ถูกต้องแล้ว แปลว่า `INTERNAL_JWT_SECRET` ไม่ตรงกัน |
| ต่อไม่ได้/timeout                    | `503 UPSTREAM_UNAVAILABLE` `{service, reason: "network"\|"timeout"}`                                             |

ดังนั้น `401` ที่ web ได้รับแปลว่าต้อง login ใหม่ หรือ login ผิดเสมอ ส่วน `403` จาก `/auth/me` แปลว่าผู้ใช้ถูกปิดใช้งาน (§3)

## 8. ข้อตกลงอื่นๆ

- Pagination: `?page=1&pageSize=20` → `{ data: [], page, pageSize, total }`
- เงินใน JSON เป็น **string ทศนิยม 2 ตำแหน่ง** (`"1250.00"`)
- วันเวลาเป็น ISO-8601 UTC
- Rate limit (MVP, ที่ gateway): `/auth/login` 10 ครั้ง/นาที/IP, `/public/*` 60 ครั้ง/นาที/IP
- Timeout ข้าม service 3 วินาที (ปรับได้ต่อ endpoint), retry สูงสุด 2 ครั้งเฉพาะ GET และ endpoint ที่ idempotent ด้วย key
- Timeout ที่ gateway ส่งต่อ: repair 10 วินาที (เผื่อ repair เรียก service อื่นพร้อม retry), media 25 วินาที (อัปโหลดรูป และต้องตอบก่อน Next ตัดที่ 30 วินาที), ตัวอื่น 3 วินาที; gateway **ไม่ retry**

## 9. Open Questions

| #   | คำถาม                                  | ค่าเริ่มต้นที่ใช้ไปก่อน                                                  | ตัดสินใจภายใน |
| --- | -------------------------------------- | ---------------------------------------------------------------- | ----------- |
| Q1  | ยกเลิกงานหลังตัดสต็อกแล้วต้องคืนสต็อกอย่างไร    | ไม่อนุญาตให้ยกเลิกหลัง IN_PROGRESS (มี `release` ใน inventory เตรียมไว้) | Sprint 4    |
| Q2  | อนุมัติแล้วสต็อกไม่พอ UX ควรเป็นอย่างไร        | ตีกลับใบเป็น SENT + แจ้งลูกค้าว่าร้านกำลังตรวจสอบ + ขึ้นแจ้งเตือนหน้า staff    | Sprint 4    |
| Q3  | ต้องการ OTP/ยืนยันเบอร์ก่อนอนุมัติไหม          | ไม่ — token ลับพอสำหรับ MVP                                         | Sprint 5    |
| Q4  | ใบเสนอราคามีวันหมดอายุไหม                 | ไม่มี                                                              | Sprint 5    |
| Q5  | ถ้าจะเลิกแชร์ secret HS256 ระหว่าง service | ใช้ HS256 ใน MVP; พิจารณา ES256 ภายหลัง                             | หลัง M2      |
