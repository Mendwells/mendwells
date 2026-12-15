# Issue ของ Sprint 2–6

ต่อจาก [Issue ของ Sprint 0–1](sprint-0-1-issues.md) แตกจาก [06 · Roadmap](../06-roadmap.md), [01 · Requirements](../01-requirements.md) และ [04 · API Design](../04-api-design.md) — ถ้าเอกสารต้นทางเปลี่ยน ให้ถือต้นทางเป็นหลัก แล้วแก้ทั้งไฟล์นี้และ Issue บน GitHub

- เปิดบน GitHub แล้วทุกข้อ (#31–#90) **สถานะงานดูที่ [GitHub](https://github.com/Mendwells/mendwells/issues)** ไฟล์นี้ไว้อ่านภาพรวม
- ไม่มีกำหนดส่ง Sprint คือลำดับงาน และรายละเอียดของ Sprint หลังๆ อาจเปลี่ยนตามที่เจอจริง ให้ทบทวนตอนเริ่ม sprint
- ทุกข้อต้องผ่าน Definition of Done ใน [05 §6](../05-team-and-ownership.md) ด้วย (ไม่เขียนซ้ำในแต่ละข้อ)
- ชื่อ branch ใช้เลข `#` ของ Issue เช่น `feat/39-parts-crud`

## งานของแต่ละคน (เรียงตามลำดับที่ควรทำ)

| Sprint            | KumPong                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Bon (`qonnow`)                                                                                                                                                                                                                                                                                                           | พี่นอร์ท (`SaBo4K`)                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **2** Tickets     | [#31](https://github.com/Mendwells/mendwells/issues/31) Contract: ticket/history<br>[#32](https://github.com/Mendwells/mendwells/issues/32) repair: client ไป customer/inventory<br>[#33](https://github.com/Mendwells/mendwells/issues/33) repair: สร้าง/รายการ/ดู ticket<br>[#44](https://github.com/Mendwells/mendwells/issues/44) identity: รายชื่อช่าง<br>[#34](https://github.com/Mendwells/mendwells/issues/34) repair: มอบหมายช่าง/วินิจฉัย<br>[#35](https://github.com/Mendwells/mendwells/issues/35) repair: state machine + log<br>[#36](https://github.com/Mendwells/mendwells/issues/36) repair: internal tickets<br>[#37](https://github.com/Mendwells/mendwells/issues/37) gateway: `/history`                                   | [#38](https://github.com/Mendwells/mendwells/issues/38) Contract: part<br>[#39](https://github.com/Mendwells/mendwells/issues/39) inventory: CRUD อะไหล่<br>[#40](https://github.com/Mendwells/mendwells/issues/40) inventory: internal parts/check<br>[#41](https://github.com/Mendwells/mendwells/issues/41) หน้าค้นประวัติ | [#42](https://github.com/Mendwells/mendwells/issues/42) รายการ ticket<br>[#43](https://github.com/Mendwells/mendwells/issues/43) ฟอร์มสร้าง ticket                                                                                                                                                                                                                                                                                                                       |
| **3** Quotation   | [#45](https://github.com/Mendwells/mendwells/issues/45) Contract: quotation<br>[#46](https://github.com/Mendwells/mendwells/issues/46) repair: คิดเงิน<br>[#47](https://github.com/Mendwells/mendwells/issues/47) repair: ใบร่าง<br>[#48](https://github.com/Mendwells/mendwells/issues/48) repair: ส่งใบ/เวอร์ชัน<br>[#49](https://github.com/Mendwells/mendwells/issues/49) Quotation Builder<br>[#54](https://github.com/Mendwells/mendwells/issues/54) ตรวจรับ M1                                                                                                                                                                                                                                                                         | [#50](https://github.com/Mendwells/mendwells/issues/50) inventory: ปรับสต็อก/ledger<br>[#51](https://github.com/Mendwells/mendwells/issues/51) inventory: ตัดสต็อก idempotent<br>[#52](https://github.com/Mendwells/mendwells/issues/52) หน้าอะไหล่/ledger                                                                     | [#53](https://github.com/Mendwells/mendwells/issues/53) หน้ารายละเอียด ticket                                                                                                                                                                                                                                                                                                                                                                                            |
| **4** Approval ⭐ | [#55](https://github.com/Mendwells/mendwells/issues/55) Contract: public portal<br>[#56](https://github.com/Mendwells/mendwells/issues/56) repair: public API + ปฏิเสธใบ<br>[#57](https://github.com/Mendwells/mendwells/issues/57) gateway: หน้า public<br>[#58](https://github.com/Mendwells/mendwells/issues/58) gateway: rate limit<br>[#59](https://github.com/Mendwells/mendwells/issues/59) repair: saga อนุมัติ ⭐<br>[#60](https://github.com/Mendwells/mendwells/issues/60) repair: reconciler<br>[#61](https://github.com/Mendwells/mendwells/issues/61) test: saga ล้มเหลว<br>[#66](https://github.com/Mendwells/mendwells/issues/66) repair: พนักงานอนุมัติแทน<br>[#68](https://github.com/Mendwells/mendwells/issues/68) ตรวจรับ M2 | [#62](https://github.com/Mendwells/mendwells/issues/62) inventory: คืนสต็อก<br>[#63](https://github.com/Mendwells/mendwells/issues/63) inventory+web: ของใกล้หมด                                                                                                                                                            | [#64](https://github.com/Mendwells/mendwells/issues/64) portal สถานะงาน ⭐<br>[#65](https://github.com/Mendwells/mendwells/issues/65) portal อนุมัติ/ปฏิเสธ ⭐<br>[#67](https://github.com/Mendwells/mendwells/issues/67) แจ้งเตือนอนุมัติมีปัญหา                                                                                                                                                                                                                                 |
| **5** Polish      | [#69](https://github.com/Mendwells/mendwells/issues/69) seed ข้าม service<br>[#70](https://github.com/Mendwells/mendwells/issues/70) E2E flow หลัก<br>[#71](https://github.com/Mendwells/mendwells/issues/71) E2E service ล่ม<br>[#72](https://github.com/Mendwells/mendwells/issues/72) ใบเสนอราคางานเพิ่ม<br>[#77](https://github.com/Mendwells/mendwells/issues/77) gateway: สิทธิ์รูปแนบ<br>[#81](https://github.com/Mendwells/mendwells/issues/81) เตรียม deploy                                                                                                                                                                                                                                                                            | [#73](https://github.com/Mendwells/mendwells/issues/73) จัดการผู้ใช้                                                                                                                                                                                                                                                         | [#74](https://github.com/Mendwells/mendwells/issues/74) Contract: media<br>[#75](https://github.com/Mendwells/mendwells/issues/75) media: อัปโหลดและรายการรูป<br>[#76](https://github.com/Mendwells/mendwells/issues/76) media: `/internal/media`<br>[#78](https://github.com/Mendwells/mendwells/issues/78) อัปโหลดและดูรูป<br>[#79](https://github.com/Mendwells/mendwells/issues/79) QR และใบรับซ่อม<br>[#80](https://github.com/Mendwells/mendwells/issues/80) เก็บงานมือถือ |
| **6** Release     | [#82](https://github.com/Mendwells/mendwells/issues/82) ทดสอบก่อนปล่อย<br>[#83](https://github.com/Mendwells/mendwells/issues/83) deploy production<br>[#84](https://github.com/Mendwells/mendwells/issues/84) README สำหรับพอร์ต<br>[#87](https://github.com/Mendwells/mendwells/issues/87) ปล่อย v1.0.0                                                                                                                                                                                                                                                                                                                                                                                                                                   | [#85](https://github.com/Mendwells/mendwells/issues/85) วิดีโอ demo                                                                                                                                                                                                                                                        | [#86](https://github.com/Mendwells/mendwells/issues/86) แก้ตาม feedback                                                                                                                                                                                                                                                                                                                                                                                                 |

- งานเสริม (Could) ที่ยังไม่มีเจ้าของ: [#88](https://github.com/Mendwells/mendwells/issues/88) ใบเสนอราคา PDF, [#89](https://github.com/Mendwells/mendwells/issues/89) แจ้งเตือน LINE, [#90](https://github.com/Mendwells/mendwells/issues/90) Dashboard สรุป
- Bug จากการทดสอบไม่มี Issue ล่วงหน้า เปิดเป็น `type:bug` ตอนเจอ ([07 §6](../07-testing-strategy.md)) และ Bon ช่วยแก้ใน Sprint 5

## เรื่องที่ต้องตัดสินก่อนเขียนโค้ด

ตอนแตกงานพบว่าเอกสารยังไม่ได้กำหนดเรื่องเหล่านี้ ให้ตัดสินในข้อที่ระบุ แล้วแก้ `docs/` ใน PR เดียวกัน

| เรื่อง                                                          | ตัดสินใน |
| ------------------------------------------------------------- | ------ |
| STAFF จะได้รายชื่อช่างจากไหน ในเมื่อ `GET /users` เปิดให้ ADMIN เท่านั้น | S2-14  |
| TECHNICIAN ค้นประวัติแล้วเห็นงานของช่างคนอื่นไหม                      | S2-07  |
| รหัส error เมื่อ SKU ซ้ำ                                          | S2-09  |
| กฎปัดเศษ VAT (ADR-0006 รอทีมยืนยัน)                               | S3-02  |
| gateway รู้ IP จริงของลูกค้าหลัง Next rewrite อย่างไร                | S4-04  |
| เก็บ `stock_issue` ที่ไหน (04 §5 พูดถึง แต่ 03 §5 ไม่มีคอลัมน์)         | S4-05  |
| endpoint ให้พนักงานอนุมัติแทนลูกค้า                                  | S4-12  |
| ลูกค้าปฏิเสธใบงานเพิ่มแล้ว ticket ไปสถานะไหน                        | S5-04  |
| ตรวจสิทธิ์ `PATCH /attachments/:id` ที่ไม่มี ticket id ใน path       | S5-09  |

## ภาพรวม

| รหัส   | Issue                                                   | งาน                                  | Owner     | Priority | ขึ้นกับ                                                   |
| ----- | ------------------------------------------------------- | ------------------------------------ | --------- | -------- | ------------------------------------------------------ |
| S2-01 | [#31](https://github.com/Mendwells/mendwells/issues/31) | Contract: ticket/history             | KumPong   | must     | —                                                      |
| S2-02 | [#32](https://github.com/Mendwells/mendwells/issues/32) | repair: client ไป customer/inventory | KumPong   | must     | —                                                      |
| S2-03 | [#33](https://github.com/Mendwells/mendwells/issues/33) | repair: สร้าง/รายการ/ดู ticket         | KumPong   | must     | S1-05, S2-01, S2-02                                    |
| S2-04 | [#34](https://github.com/Mendwells/mendwells/issues/34) | repair: มอบหมายช่าง/วินิจฉัย             | KumPong   | must     | S2-03                                                  |
| S2-05 | [#35](https://github.com/Mendwells/mendwells/issues/35) | repair: state machine + log          | KumPong   | must     | S2-03, S2-04                                           |
| S2-06 | [#36](https://github.com/Mendwells/mendwells/issues/36) | repair: internal tickets             | KumPong   | must     | S2-03                                                  |
| S2-07 | [#37](https://github.com/Mendwells/mendwells/issues/37) | gateway: `/history`                  | KumPong   | must     | S1-04, S1-09, S2-01, S2-06                             |
| S2-08 | [#38](https://github.com/Mendwells/mendwells/issues/38) | Contract: part                       | qonnow    | must     | —                                                      |
| S2-09 | [#39](https://github.com/Mendwells/mendwells/issues/39) | inventory: CRUD อะไหล่                | qonnow    | must     | S2-08                                                  |
| S2-10 | [#40](https://github.com/Mendwells/mendwells/issues/40) | inventory: internal parts/check      | qonnow    | must     | S2-09                                                  |
| S2-11 | [#41](https://github.com/Mendwells/mendwells/issues/41) | web: หน้าค้นประวัติ                      | qonnow    | must     | S1-10, S1-11, S1-12, S2-07                             |
| S2-12 | [#42](https://github.com/Mendwells/mendwells/issues/42) | web: รายการ ticket                   | SaBo4K    | must     | S1-11, S1-12, S2-03                                    |
| S2-13 | [#43](https://github.com/Mendwells/mendwells/issues/43) | web: ฟอร์มสร้าง ticket                 | SaBo4K    | must     | S1-08, S1-11, S1-12, S2-03                             |
| S2-14 | [#44](https://github.com/Mendwells/mendwells/issues/44) | identity: รายชื่อช่าง                   | KumPong   | must     | S1-02                                                  |
| S3-01 | [#45](https://github.com/Mendwells/mendwells/issues/45) | Contract: quotation                  | KumPong   | must     | S2-01                                                  |
| S3-02 | [#46](https://github.com/Mendwells/mendwells/issues/46) | repair: คิดเงิน                        | KumPong   | must     | —                                                      |
| S3-03 | [#47](https://github.com/Mendwells/mendwells/issues/47) | repair: ใบร่าง                        | KumPong   | must     | S1-05, S2-02, S2-03, S3-01, S3-02                      |
| S3-04 | [#48](https://github.com/Mendwells/mendwells/issues/48) | repair: ส่งใบ/เวอร์ชัน                  | KumPong   | must     | S2-05, S3-03                                           |
| S3-05 | [#49](https://github.com/Mendwells/mendwells/issues/49) | web: Quotation Builder               | KumPong   | must     | S1-11, S1-12, S2-09, S3-03, S3-04                      |
| S3-06 | [#50](https://github.com/Mendwells/mendwells/issues/50) | inventory: ปรับสต็อก/ledger            | qonnow    | must     | S2-09                                                  |
| S3-07 | [#51](https://github.com/Mendwells/mendwells/issues/51) | inventory: ตัดสต็อก idempotent         | qonnow    | must     | S3-06                                                  |
| S3-08 | [#52](https://github.com/Mendwells/mendwells/issues/52) | web: หน้าอะไหล่/ledger                 | qonnow    | must     | S1-11, S1-12, S2-09, S3-06                             |
| S3-09 | [#53](https://github.com/Mendwells/mendwells/issues/53) | web: หน้ารายละเอียด ticket             | SaBo4K    | must     | S2-04, S2-05, S2-12, S2-14                             |
| S3-10 | [#54](https://github.com/Mendwells/mendwells/issues/54) | ตรวจรับ M1                            | KumPong   | must     | S2-07, S2-10, S2-11, S2-13, S3-05, S3-07, S3-08, S3-09 |
| S4-01 | [#55](https://github.com/Mendwells/mendwells/issues/55) | Contract: public portal              | KumPong   | must     | S3-01                                                  |
| S4-02 | [#56](https://github.com/Mendwells/mendwells/issues/56) | repair: public API + ปฏิเสธใบ         | KumPong   | must     | S3-04, S4-01                                           |
| S4-03 | [#57](https://github.com/Mendwells/mendwells/issues/57) | gateway: หน้า public                  | KumPong   | must     | S4-01, S4-02                                           |
| S4-04 | [#58](https://github.com/Mendwells/mendwells/issues/58) | gateway: rate limit                  | KumPong   | must     | S1-04                                                  |
| S4-05 | [#59](https://github.com/Mendwells/mendwells/issues/59) | repair: saga อนุมัติ ⭐                 | KumPong   | must     | S2-02, S3-04, S3-07, S4-01                             |
| S4-06 | [#60](https://github.com/Mendwells/mendwells/issues/60) | repair: reconciler                   | KumPong   | must     | S4-05                                                  |
| S4-07 | [#61](https://github.com/Mendwells/mendwells/issues/61) | test: saga ล้มเหลว                    | KumPong   | must     | S4-05, S4-06                                           |
| S4-08 | [#62](https://github.com/Mendwells/mendwells/issues/62) | inventory: คืนสต็อก                    | qonnow    | should   | S3-07                                                  |
| S4-09 | [#63](https://github.com/Mendwells/mendwells/issues/63) | inventory+web: ของใกล้หมด             | qonnow    | should   | S2-09, S3-08                                           |
| S4-10 | [#64](https://github.com/Mendwells/mendwells/issues/64) | web: portal สถานะงาน ⭐              | SaBo4K    | must     | S1-11, S1-12, S4-01, S4-03                             |
| S4-11 | [#65](https://github.com/Mendwells/mendwells/issues/65) | web: portal อนุมัติ/ปฏิเสธ ⭐            | SaBo4K    | must     | S4-02, S4-05, S4-10                                    |
| S4-12 | [#66](https://github.com/Mendwells/mendwells/issues/66) | repair: พนักงานอนุมัติแทน                | KumPong   | should   | S4-05                                                  |
| S4-13 | [#67](https://github.com/Mendwells/mendwells/issues/67) | web: แจ้งเตือนอนุมัติมีปัญหา                | SaBo4K    | must     | S3-09, S4-05                                           |
| S4-14 | [#68](https://github.com/Mendwells/mendwells/issues/68) | ตรวจรับ M2                            | KumPong   | must     | S4-03, S4-04, S4-06, S4-07, S4-11, S4-13               |
| S5-01 | [#69](https://github.com/Mendwells/mendwells/issues/69) | seed ข้าม service                     | KumPong   | must     | S1-02, S1-08, S2-09, S3-04                             |
| S5-02 | [#70](https://github.com/Mendwells/mendwells/issues/70) | E2E flow หลัก                         | KumPong   | must     | S4-11, S5-01                                           |
| S5-03 | [#71](https://github.com/Mendwells/mendwells/issues/71) | E2E service ล่ม                       | KumPong   | must     | S4-06, S5-02                                           |
| S5-04 | [#72](https://github.com/Mendwells/mendwells/issues/72) | ใบเสนอราคางานเพิ่ม                     | KumPong   | should   | S3-05, S4-05                                           |
| S5-05 | [#73](https://github.com/Mendwells/mendwells/issues/73) | web: จัดการผู้ใช้                        | qonnow    | must     | S1-02, S1-11, S1-12                                    |
| S5-06 | [#74](https://github.com/Mendwells/mendwells/issues/74) | Contract: media                      | SaBo4K    | should   | S0-11                                                  |
| S5-07 | [#75](https://github.com/Mendwells/mendwells/issues/75) | media: อัปโหลดและรายการรูป             | SaBo4K    | should   | S5-06                                                  |
| S5-08 | [#76](https://github.com/Mendwells/mendwells/issues/76) | media: `/internal/media`             | SaBo4K    | should   | S5-07                                                  |
| S5-09 | [#77](https://github.com/Mendwells/mendwells/issues/77) | gateway: สิทธิ์รูปแนบ                    | KumPong   | should   | S2-06, S4-03, S5-07, S5-08                             |
| S5-10 | [#78](https://github.com/Mendwells/mendwells/issues/78) | web: อัปโหลดและดูรูป                    | SaBo4K    | should   | S3-09, S4-10, S5-07, S5-09                             |
| S5-11 | [#79](https://github.com/Mendwells/mendwells/issues/79) | web: QR และใบรับซ่อม                   | SaBo4K    | should   | S3-09, S4-10                                           |
| S5-12 | [#80](https://github.com/Mendwells/mendwells/issues/80) | web: เก็บงานมือถือ                      | SaBo4K    | must     | S4-11, S5-11                                           |
| S5-13 | [#81](https://github.com/Mendwells/mendwells/issues/81) | เตรียม deploy                         | KumPong   | could    | S4-04, S4-14                                           |
| S6-01 | [#82](https://github.com/Mendwells/mendwells/issues/82) | ทดสอบก่อนปล่อย                         | KumPong   | must     | S5-03, S5-05, S5-12                                    |
| S6-02 | [#83](https://github.com/Mendwells/mendwells/issues/83) | deploy production                    | KumPong   | could    | S5-13, S6-01                                           |
| S6-03 | [#84](https://github.com/Mendwells/mendwells/issues/84) | README สำหรับพอร์ต                     | KumPong   | must     | S4-14, S5-12                                           |
| S6-04 | [#85](https://github.com/Mendwells/mendwells/issues/85) | วิดีโอ demo                            | qonnow    | should   | S6-01                                                  |
| S6-05 | [#86](https://github.com/Mendwells/mendwells/issues/86) | web: แก้ตาม feedback                  | SaBo4K    | should   | S6-01                                                  |
| S6-06 | [#87](https://github.com/Mendwells/mendwells/issues/87) | ปล่อย v1.0.0                          | KumPong   | must     | S6-01, S6-03                                           |
| S6-07 | [#88](https://github.com/Mendwells/mendwells/issues/88) | ใบเสนอราคา PDF                       | ยังไม่กำหนด | could    | S3-05                                                  |
| S6-08 | [#89](https://github.com/Mendwells/mendwells/issues/89) | แจ้งเตือน LINE                         | ยังไม่กำหนด | could    | S4-05                                                  |
| S6-09 | [#90](https://github.com/Mendwells/mendwells/issues/90) | Dashboard สรุป                        | ยังไม่กำหนด | could    | S3-09, S4-05                                           |

---

## Sprint 2 · Tickets

เป้าหมาย: สร้างและติดตามงานภายในร้าน

### S2-01 · `feat(contracts): add ticket and history schemas`

- **Issue:** [#31](https://github.com/Mendwells/mendwells/issues/31)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-12, FR-20, FR-21, FR-22, FR-23, FR-24
- **ขึ้นกับ:** —

PR แบบ contract-first ของ ticket และ history ให้ฝั่ง web เริ่มได้ก่อน repair เสร็จ เขียนที่ `schemas/ticket.ts` ตาม [04 §3](../04-api-design.md) ใช้ `schemas/auth.ts` เป็นตัวอย่าง

**Acceptance**

- [ ] มี schema ครบทุก endpoint ของ `/tickets` และ `GET /history` รวม query ตัวกรองและการแบ่งหน้าตาม [04 §8](../04-api-design.md)
- [ ] response ของ history มีธง `ticketsUnavailable` สำหรับตอน repair ล่ม
- [ ] ใช้ enum จาก `enums.ts` ไม่เขียนค่าสถานะซ้ำ
- [ ] มี unit test ของ schema

### S2-02 · `feat(repair): add customer and inventory clients`

- **Issue:** [#32](https://github.com/Mendwells/mendwells/issues/32)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-20, FR-30
- **ขึ้นกับ:** —

ตัวเรียก customer และ inventory จาก repair ใช้ `createServiceClient` ของ service-kit และ schema ใน `schemas/internal.ts` ทำ test ด้วย mock ได้เลยโดยไม่ต้องรอ service จริงเสร็จ

**Acceptance**

- [ ] เรียก `GET /internal/devices/:id`, `GET /internal/parts`, `POST /internal/stock/check` และ `POST /internal/stock/deductions` ได้
- [ ] response ผิด schema → `502 UPSTREAM_ERROR`; ต่อไม่ได้หรือ timeout → `503 UPSTREAM_UNAVAILABLE`
- [ ] mock ใน test สร้างจาก schema ใน `contracts` ไม่เขียน JSON เอง ([07 §1](../07-testing-strategy.md))

### S2-03 · `feat(repair): create, list and read tickets`

- **Issue:** [#33](https://github.com/Mendwells/mendwells/issues/33)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-20, FR-23
- **ขึ้นกับ:** S1-05, S2-01, S2-02

`POST /tickets`, `GET /tickets` และ `GET /tickets/:id` ตอนสร้างให้ดึงข้อมูลอุปกรณ์และลูกค้าจาก customer มาเก็บเป็น snapshot ([03 §5](../03-database.md))

**Acceptance**

- [ ] สร้างแล้วได้ `ticket_code` ตาม [03 §8](../03-database.md), `public_token` ตาม [03 §9](../03-database.md), สถานะ `PENDING` และ status log แถวแรก
- [ ] สร้างพร้อมกันหลายใบ รหัสไม่ซ้ำ และวันที่ในรหัสใช้เวลา `Asia/Bangkok`
- [ ] customer ล่ม → `503` และไม่มี ticket ค้างใน DB
- [ ] กรองตามสถานะ ช่าง และคำค้นได้ พร้อมแบ่งหน้า; 1,000 แถวตอบใน 300 ms บนเครื่อง dev
- [ ] TECHNICIAN เห็นเฉพาะงานที่ได้รับมอบหมาย และสร้าง ticket ไม่ได้

### S2-04 · `feat(repair): add technician assignment and diagnosis`

- **Issue:** [#34](https://github.com/Mendwells/mendwells/issues/34)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-21, FR-24
- **ขึ้นกับ:** S2-03

`PATCH /tickets/:id` แก้ช่าง ผลวินิจฉัย และอาการที่แจ้ง

**Acceptance**

- [ ] STAFF และ ADMIN มอบหมายหรือเปลี่ยนช่างได้ TECHNICIAN ทำไม่ได้
- [ ] TECHNICIAN แก้ผลวินิจฉัยได้เฉพาะงานของตัวเอง
- [ ] ส่งฟิลด์นอกเหนือจากสามตัวนี้แล้วไม่มีผลต่อสถานะหรือรหัส ticket

### S2-05 · `feat(repair): add status transitions and status log`

- **Issue:** [#35](https://github.com/Mendwells/mendwells/issues/35)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-22
- **ขึ้นกับ:** S2-03, S2-04

`POST /tickets/:id/status` และ `GET /tickets/:id/logs` ใช้ `TICKET_TRANSITIONS` จาก `contracts` ห้ามเขียนตารางใหม่ใน repair ([04 §6](../04-api-design.md))

**Acceptance**

- [ ] `PENDING` → `COMPLETED` ได้ `409 INVALID_TRANSITION` และสถานะไม่เปลี่ยน
- [ ] เปลี่ยนสำเร็จมี log ที่บอกสถานะเดิม สถานะใหม่ ผู้เปลี่ยน และเวลา โดยเขียนใน transaction เดียวกับสถานะ
- [ ] `DIAGNOSING` ต้องมีช่างก่อน; `CANCELLED` ต้องมี remark และยกเลิกหลัง `IN_PROGRESS` ไม่ได้
- [ ] ตั้ง `WAITING_APPROVAL` หรือ `IN_PROGRESS` ผ่าน endpoint นี้ไม่ได้ ต้องผ่านการส่งใบและการอนุมัติ
- [ ] ตอนส่งมอบ `final_cost` เท่ากับผลรวมของใบที่ `APPROVED`
- [ ] ขอเปลี่ยนพร้อมกันสองครั้ง สำเร็จครั้งเดียว

### S2-06 · `feat(repair): add internal ticket lookup`

- **Issue:** [#36](https://github.com/Mendwells/mendwells/issues/36)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-12
- **ขึ้นกับ:** S2-03

`GET /internal/tickets?deviceIds=` ให้ gateway ใช้ทำประวัติ และ `GET /internal/tickets/:id/summary` ให้ gateway ตรวจสิทธิ์รูปแนบใน Sprint 5

**Acceptance**

- [ ] response ตรงตาม schema ใน `schemas/internal.ts` (มี contract test)
- [ ] id ที่ไม่พบไม่ใช่ error; ไม่พบเลยได้ `data: []`
- [ ] เรียกได้เฉพาะ `iss=gateway`

### S2-07 · `feat(gateway): add service history lookup`

- **Issue:** [#37](https://github.com/Mendwells/mendwells/issues/37)
- **Labels:** `type:feature` `svc:gateway` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-12
- **ขึ้นกับ:** S1-04, S1-09, S2-01, S2-06

`GET /history?q=` ที่ gateway ค้นลูกค้าจาก customer แล้วดึง ticket จาก repair มารวมกัน ([04 §3](../04-api-design.md) หัวข้อ Composition)

**Acceptance**

- [ ] ค้นด้วยเบอร์ ทะเบียน หรือ Serial แล้วได้ลูกค้า อุปกรณ์ และ ticket ย้อนหลัง
- [ ] customer ล่ม → `503`; repair ล่ม → คืนลูกค้าและอุปกรณ์พร้อม `ticketsUnavailable`
- [ ] ไม่พบลูกค้าแล้วไม่เรียก repair
- [ ] ต้อง login ก่อน และตัดสินไว้ใน `docs/04` ว่า TECHNICIAN เห็นประวัติได้แค่ไหน (ปกติ TECHNICIAN อ่านได้เฉพาะงานของตัวเอง)

### S2-08 · `feat(contracts): add part schemas`

- **Issue:** [#38](https://github.com/Mendwells/mendwells/issues/38)
- **Labels:** `type:feature` `svc:inventory` `priority:must` `sprint:2`
- **Owner:** qonnow
- **Requirement:** FR-40, FR-42, FR-43
- **ขึ้นกับ:** —

PR แบบ contract-first ของ `/parts` เขียนที่ `schemas/part.ts` ตาม [04 §3](../04-api-design.md) ฝั่ง inventory

**Acceptance**

- [ ] มี schema ครบทุก endpoint ของ `/parts` รวมการปรับสต็อกและรายการเคลื่อนไหว
- [ ] เงินเป็น string ทศนิยม 2 ตำแหน่ง และจำนวนสต็อกเป็นจำนวนเต็ม
- [ ] schema ของ `PATCH` ไม่รับ `stockQty`

### S2-09 · `feat(inventory): add parts crud`

- **Issue:** [#39](https://github.com/Mendwells/mendwells/issues/39)
- **Labels:** `type:feature` `svc:inventory` `priority:must` `sprint:2`
- **Owner:** qonnow
- **Requirement:** FR-40
- **ขึ้นกับ:** S2-08

สร้างตาราง `parts`, `stock_movements` และ `stock_deductions` ([03 §6](../03-database.md)) แล้วทำ `GET`, `POST` และ `PATCH` ของ `/parts`

**Acceptance**

- [ ] มี migration พร้อม CHECK, UNIQUE และ index ตาม [03 §6](../03-database.md) และ [03 §10](../03-database.md)
- [ ] ค้นหาด้วย SKU หรือชื่อได้ พร้อมแบ่งหน้า
- [ ] อะไหล่ใหม่เริ่มที่สต็อก 0 และ `PATCH` แก้สต็อกตรงๆ ไม่ได้ (ปรับผ่าน S3-06)
- [ ] SKU ซ้ำได้ error ที่อ่านเข้าใจ โดยตกลงรหัส error กับ KumPong แล้วเพิ่มใน [04 §7](../04-api-design.md)
- [ ] TECHNICIAN อ่านได้อย่างเดียว

### S2-10 · `feat(inventory): add internal parts and stock check`

- **Issue:** [#40](https://github.com/Mendwells/mendwells/issues/40)
- **Labels:** `type:feature` `svc:inventory` `priority:must` `sprint:2`
- **Owner:** qonnow
- **Requirement:** FR-30, FR-31
- **ขึ้นกับ:** S2-09

`GET /internal/parts?ids=` และ `POST /internal/stock/check` ให้ repair ใช้ตอนทำและส่งใบเสนอราคา

**Acceptance**

- [ ] response ตรงตาม schema ใน `schemas/internal.ts` (มี contract test)
- [ ] `stock/check` ตอบ `200` เสมอ รวมจำนวนของ part เดียวกันก่อนเทียบ และ part ที่ไม่พบนับว่าเหลือ 0
- [ ] ไม่มีการจองหรือตัดสต็อกในงานนี้
- [ ] เรียกได้เฉพาะ `iss=repair`

### S2-11 · `feat(web): add service history lookup page`

- **Issue:** [#41](https://github.com/Mendwells/mendwells/issues/41)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:2`
- **Owner:** qonnow
- **Requirement:** FR-12
- **ขึ้นกับ:** S1-10, S1-11, S1-12, S2-07

หน้าค้นประวัติซ่อมด้วยเบอร์ ทะเบียน หรือ Serial เริ่มทำด้วยข้อมูลตัวอย่างจาก schema ของ S2-01 ได้

**Acceptance**

- [ ] เห็นลูกค้า อุปกรณ์ และ ticket ย้อนหลัง กดไปหน้า ticket ได้
- [ ] `ticketsUnavailable` แสดงว่าดูประวัติงานไม่ได้ชั่วคราว ไม่ใช่ "ไม่มีประวัติ"
- [ ] มีสถานะกำลังโหลด ไม่พบ และ error

### S2-12 · `feat(web): add ticket list page`

- **Issue:** [#42](https://github.com/Mendwells/mendwells/issues/42)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:2`
- **Owner:** SaBo4K
- **Requirement:** FR-23
- **ขึ้นกับ:** S1-11, S1-12, S2-03

หน้ารายการ ticket พร้อมตัวกรอง เริ่มด้วยข้อมูลตัวอย่างจาก schema ของ S2-01 ได้ระหว่างรอ repair

**Acceptance**

- [ ] กรองตามสถานะและคำค้น และแบ่งหน้าได้ โดยตัวกรองอยู่ใน URL (รีเฟรชแล้วไม่หาย)
- [ ] กรองตามช่างได้ (ตัวเลือกช่างมาจาก S2-14 ทำตามหลังได้)
- [ ] เวลาแสดงเป็น `Asia/Bangkok` และสถานะเป็นภาษาไทย
- [ ] มีสถานะกำลังโหลด ว่างเปล่า และ error

### S2-13 · `feat(web): add create ticket form`

- **Issue:** [#43](https://github.com/Mendwells/mendwells/issues/43)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:2`
- **Owner:** SaBo4K
- **Requirement:** FR-20
- **ขึ้นกับ:** S1-08, S1-11, S1-12, S2-03

ฟอร์มรับเครื่อง: เลือกลูกค้า เลือกอุปกรณ์ บันทึกอาการ

**Acceptance**

- [ ] ค้นหาลูกค้าและเลือกอุปกรณ์ของลูกค้าคนนั้นได้ ถ้ายังไม่มีให้ไปหน้าเพิ่มของ Bon (S1-10) ได้
- [ ] สร้างสำเร็จแล้วเห็น `ticket_code` และไปหน้า ticket
- [ ] กดบันทึกรัวๆ ได้ ticket เดียว
- [ ] customer ล่ม (`503`) แสดงข้อความที่เข้าใจได้ และข้อมูลที่กรอกไม่หาย

### S2-14 · `feat(identity): list technicians for ticket assignment`

- **Issue:** [#44](https://github.com/Mendwells/mendwells/issues/44)
- **Labels:** `type:feature` `svc:identity` `priority:must` `sprint:2`
- **Owner:** KumPong
- **Requirement:** FR-21
- **ขึ้นกับ:** S1-02

**ช่องว่างในสเปค:** STAFF ต้องเลือกช่างตอนมอบหมายงาน แต่ `GET /users` เปิดให้ ADMIN เท่านั้น จึงยังไม่มีทางได้รายชื่อช่าง ต้องเลือกวิธีก่อน เช่น เพิ่ม endpoint ที่คืนเฉพาะ `id` และ `name` ของช่างที่ยังใช้งานอยู่

**Acceptance**

- [ ] เลือกวิธีแล้วและเพิ่มใน [04 §1–§3](../04-api-design.md) และ `schemas/auth.ts`
- [ ] STAFF ได้รายชื่อช่างที่ยังใช้งานอยู่ โดยไม่เห็น email หรือข้อมูลอื่น
- [ ] สิทธิ์ของ `/users` เดิมไม่เปลี่ยน

---

## Sprint 3 · Quotation

เป้าหมาย: ทำและส่งใบเสนอราคาได้ จบแล้วตรวจรับ M1

### S3-01 · `feat(contracts): add quotation schemas`

- **Issue:** [#45](https://github.com/Mendwells/mendwells/issues/45)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** FR-30, FR-31, FR-33
- **ขึ้นกับ:** S2-01

PR แบบ contract-first ของใบเสนอราคา เขียนที่ `schemas/quotation.ts` ตาม [04 §3](../04-api-design.md) และ [ADR-0003](../adr/0003-quotation-versioning.md)

**Acceptance**

- [ ] มี schema ครบทุก endpoint ของ `/quotations` และ `POST /tickets/:id/quotations`
- [ ] รายการแบบ PART รับแค่ `partId` และจำนวนเต็ม ไม่รับราคาจาก client; ค่าแรงรับจำนวนทศนิยมได้
- [ ] response ของการส่งใบมีลิงก์ลูกค้าและคำเตือนสต็อกไม่พอ

### S3-02 · `feat(repair): add money calculation`

- **Issue:** [#46](https://github.com/Mendwells/mendwells/issues/46)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** FR-30
- **ขึ้นกับ:** —

ฟังก์ชันคิดยอดเป็นสตางค์ที่ `lib/money.ts` ตาม [ADR-0006](../adr/0006-money-handling.md) เริ่มก่อน Sprint 3 ได้ เพราะไม่ขึ้นกับงานอื่น

**Acceptance**

- [ ] ทีมยืนยันกฎปัดเศษ (ADR เสนอ half-up ที่ยอดรวมของใบ) และบันทึกใน ADR ก่อนเขียน test
- [ ] คำนวณยอดแต่ละบรรทัด subtotal, VAT และ total ได้ตรง โดยไม่ใช้ float กับเงิน
- [ ] มี unit test กรณีปัดเศษ จำนวนทศนิยมของค่าแรง VAT 0 และยอดสูงสุดของ `numeric(12,2)`

### S3-03 · `feat(repair): create and edit quotation drafts`

- **Issue:** [#47](https://github.com/Mendwells/mendwells/issues/47)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** FR-30
- **ขึ้นกับ:** S1-05, S2-02, S2-03, S3-01, S3-02

สร้าง ดู และแก้ใบเสนอราคาที่เป็น `DRAFT` ราคาอะไหล่ดึงจาก inventory แล้วเก็บเป็น snapshot (ใช้ mock ได้จนกว่า S2-10 จะเสร็จ)

**Acceptance**

- [ ] ราคา ชื่อ และ SKU มาจาก inventory เสมอ; ราคาอะไหล่เปลี่ยนทีหลังแล้วใบเดิมไม่เปลี่ยน
- [ ] แก้ใบที่ไม่ใช่ `DRAFT` → `409 QUOTATION_NOT_EDITABLE`
- [ ] อะไหล่ที่ไม่มีหรือปิดใช้งานแล้วใส่ในใบไม่ได้
- [ ] TECHNICIAN ร่างใบได้เฉพาะงานของตัวเอง
- [ ] `GET /tickets/:id` มีใบเสนอราคาทุกเวอร์ชัน

### S3-04 · `feat(repair): send and re-version quotations`

- **Issue:** [#48](https://github.com/Mendwells/mendwells/issues/48)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** FR-31, FR-33
- **ขึ้นกับ:** S2-05, S3-03

`POST /quotations/:id/send` เปลี่ยนใบเป็น `SENT` และ ticket เป็น `WAITING_APPROVAL` และทำใบเวอร์ชันใหม่โดยใบเก่าไม่หาย

**Acceptance**

- [ ] ส่งแล้วได้ลิงก์ `/track/<public_token>` และคำเตือนถ้าสต็อกไม่พอ (เตือนเฉยๆ ไม่ห้ามส่ง)
- [ ] มีใบ `SENT` หรือ `APPROVING` ได้ใบเดียวต่อ ticket แม้ส่งพร้อมกัน
- [ ] STAFF ดึง ticket กลับไป `DIAGNOSING` → ใบเดิมเป็น `SUPERSEDED`; ยกเลิก ticket แล้วใบที่ส่งไว้อนุมัติไม่ได้อีก
- [ ] ใบที่อยู่ระหว่าง `APPROVING` ดึงกลับหรือยกเลิกไม่ได้
- [ ] TECHNICIAN ส่งใบไม่ได้; ใบว่างส่งไม่ได้

### S3-05 · `feat(web): add quotation builder`

- **Issue:** [#49](https://github.com/Mendwells/mendwells/issues/49)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** FR-30, FR-31, FR-33
- **ขึ้นกับ:** S1-11, S1-12, S2-09, S3-03, S3-04

หน้าทำใบเสนอราคาใน `src/app/**/quotations`

**Acceptance**

- [ ] ค้นหาและเพิ่มอะไหล่ เพิ่มค่าแรง แก้จำนวน และลบแถวได้
- [ ] ยอดที่บันทึกมาจากเซิร์ฟเวอร์ ตัวเลขที่คำนวณในหน้าเป็นแค่ตัวอย่าง
- [ ] ส่งใบแล้วคัดลอกลิงก์ลูกค้าได้ และเห็นคำเตือนสต็อกไม่พอ
- [ ] ดูใบเวอร์ชันเก่าได้ และทำใบใหม่จากใบที่ถูกปฏิเสธได้

### S3-06 · `feat(inventory): add stock adjustments and ledger`

- **Issue:** [#50](https://github.com/Mendwells/mendwells/issues/50)
- **Labels:** `type:feature` `svc:inventory` `priority:must` `sprint:3`
- **Owner:** qonnow
- **Requirement:** FR-42
- **ขึ้นกับ:** S2-09

`POST /parts/:id/stock-adjustments` และ `GET /parts/:id/movements`

**Acceptance**

- [ ] ทุกการปรับเขียน `stock_movements` และอัปเดต `stock_qty` ใน transaction เดียว
- [ ] ปรับจนติดลบไม่ได้ และได้ error ที่อ่านเข้าใจ
- [ ] มี test ว่า `stock_qty` เท่ากับผลรวมของ `delta` เสมอ รวมกรณีปรับพร้อมกัน
- [ ] STAFF รับของเข้าได้ ADMIN ปรับได้ทุกแบบ TECHNICIAN ปรับไม่ได้

### S3-07 · `feat(inventory): add idempotent stock deductions`

- **Issue:** [#51](https://github.com/Mendwells/mendwells/issues/51)
- **Labels:** `type:feature` `svc:inventory` `priority:must` `sprint:3`
- **Owner:** qonnow
- **Requirement:** FR-41
- **ขึ้นกับ:** S3-06

`POST /internal/stock/deductions` หัวใจของการอนุมัติ อ่าน [ADR-0004](../adr/0004-stock-deduction.md) และ [04 §5](../04-api-design.md) ก่อนเริ่ม · **KumPong รองานนี้อยู่** (S4-05)

**Acceptance**

- [ ] ตัดครบทุกรายการหรือไม่ตัดเลย; ไม่พอ → `409 INSUFFICIENT_STOCK`
- [ ] เรียกซ้ำด้วย key เดิมได้ `DEDUCTED` เดิมและไม่ตัดซ้ำ แม้ยิงพร้อมกัน
- [ ] part เดียวกันหลายแถวถูกรวมจำนวนก่อน; สองใบแย่งของชิ้นสุดท้าย สำเร็จใบเดียว
- [ ] มี stock movement ของทุกรายการที่ตัด พร้อม `ticket_id` และ `quotation_id`
- [ ] response ตรงตาม schema (มี contract test) และเรียกได้เฉพาะ `iss=repair`

### S3-08 · `feat(web): add parts and stock ledger pages`

- **Issue:** [#52](https://github.com/Mendwells/mendwells/issues/52)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:3`
- **Owner:** qonnow
- **Requirement:** FR-40, FR-42
- **ขึ้นกับ:** S1-11, S1-12, S2-09, S3-06

หน้ารายการอะไหล่ ฟอร์มเพิ่ม/แก้ ฟอร์มปรับสต็อก และประวัติการเคลื่อนไหว ใน `src/app/**/parts`

**Acceptance**

- [ ] เพิ่ม แก้ไข และค้นหาอะไหล่ได้จากหน้าเว็บ
- [ ] ปรับสต็อกพร้อมเหตุผลได้ และเห็นแถวใหม่ในประวัติทันที
- [ ] ปุ่มแก้และปรับสต็อกไม่แสดงกับ TECHNICIAN
- [ ] มีสถานะกำลังโหลด ว่างเปล่า และ error

### S3-09 · `feat(web): add ticket detail page`

- **Issue:** [#53](https://github.com/Mendwells/mendwells/issues/53)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:3`
- **Owner:** SaBo4K
- **Requirement:** FR-21, FR-22, FR-24
- **ขึ้นกับ:** S2-04, S2-05, S2-12, S2-14

หน้า ticket สำหรับพนักงาน: ข้อมูลงาน timeline ปุ่มเปลี่ยนสถานะ ผลวินิจฉัย มอบหมายช่าง และลิงก์ไปใบเสนอราคา

**Acceptance**

- [ ] ปุ่มสถานะแสดงเฉพาะที่ทำได้ตาม `TICKET_TRANSITIONS` จาก `contracts` และตาม role
- [ ] ยกเลิกงานต้องใส่เหตุผลก่อนกดได้
- [ ] มีคนอื่นเปลี่ยนสถานะไปก่อน (`409`) แล้วหน้าแสดงข้อความและโหลดข้อมูลใหม่
- [ ] timeline แสดงใครทำอะไรเมื่อไหร่ ตามเวลา `Asia/Bangkok`

### S3-10 · `chore(repo): verify m1 internal mvp`

- **Issue:** [#54](https://github.com/Mendwells/mendwells/issues/54)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:3`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S2-07, S2-10, S2-11, S2-13, S3-05, S3-07, S3-08, S3-09

ตรวจรับ M1 ตาม [06 §3](../06-roadmap.md) และตัดสินใจว่าจะใช้ 6 service ต่อ หรือใช้ทางถอยใน [06 §2](../06-roadmap.md)

**Acceptance**

- [ ] STAFF สร้าง ticket ทำใบเสนอราคา และส่งใบได้บน `docker compose --profile full`
- [ ] ปิดทีละ service แล้วผลตรงกับ [02 §7](../02-architecture.md)
- [ ] บันทึกการตัดสินใจเรื่องทางถอยไว้ใน Issue นี้ และเปิด `type:bug` ของปัญหาที่เจอ

---

## Sprint 4 · Approval ⭐

เป้าหมาย: ลูกค้าอนุมัติแล้วตัดสต็อก จบแล้วตรวจรับ M2

### S4-01 · `feat(contracts): add public portal schemas`

- **Issue:** [#55](https://github.com/Mendwells/mendwells/issues/55)
- **Labels:** `type:feature` `svc:repair` `svc:gateway` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-32, FR-50, FR-51, FR-52, FR-53
- **ขึ้นกับ:** S3-01

PR แบบ contract-first ของ `/public/*` เขียนที่ `schemas/public.ts` ตาม [04 §3](../04-api-design.md) ให้พี่นอร์ทเริ่มหน้า portal ได้ก่อน

**Acceptance**

- [ ] มี schema ของสถานะงาน ใบเสนอราคา การอนุมัติ (`200` และ `202`) และการปฏิเสธ
- [ ] ไม่มี `ticketId` ชื่อช่าง ต้นทุน หรือ id ผู้ใช้ใน response
- [ ] ช่องรูปเป็น array ว่างได้ เพราะรูปมาใน Sprint 5

### S4-02 · `feat(repair): serve public ticket and quotation`

- **Issue:** [#56](https://github.com/Mendwells/mendwells/issues/56)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-32, FR-50, FR-52
- **ขึ้นกับ:** S3-04, S4-01

`GET /internal/public/tickets/:token` และฝั่ง repair ของ `GET /public/tickets/:token/quotation` กับ `POST .../quotation/reject`

**Acceptance**

- [ ] token ผิด → `404` ข้อความเดียวกันทุกกรณี
- [ ] เบอร์โทร ทะเบียน และ Serial ถูก mask ตั้งแต่ที่ repair ตาม [04 §4](../04-api-design.md)
- [ ] ปฏิเสธแล้วใบเป็น `REJECTED` พร้อมเหตุผล ticket กลับไป `DIAGNOSING` และ log บอกว่าลูกค้าเป็นผู้ทำ
- [ ] ปฏิเสธซ้ำ หรือปฏิเสธใบที่กำลัง `APPROVING` ไม่ทำให้สถานะเพี้ยน

### S4-03 · `feat(gateway): compose the public ticket view`

- **Issue:** [#57](https://github.com/Mendwells/mendwells/issues/57)
- **Labels:** `type:feature` `svc:gateway` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-50, FR-51, FR-52
- **ขึ้นกับ:** S4-01, S4-02

`GET /public/tickets/:token` ที่ gateway รวมสถานะจาก repair กับรูปจาก media ([04 §3](../04-api-design.md) หัวข้อ Composition) รูปจริงมาใน S5-08

**Acceptance**

- [ ] gateway ตัด `ticketId` ออกก่อนตอบลูกค้า
- [ ] media ล่มหรือยังไม่มี endpoint → ตอบสถานะปกติโดยไม่มีรูป
- [ ] ไม่อ่าน cookie ของพนักงาน แม้เบราว์เซอร์ส่งมาด้วย

### S4-04 · `feat(gateway): add rate limits`

- **Issue:** [#58](https://github.com/Mendwells/mendwells/issues/58)
- **Labels:** `type:feature` `svc:gateway` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-01, FR-50
- **ขึ้นกับ:** S1-04

จำกัดจำนวนครั้งต่อ IP ที่ gateway: `/auth/login` 10 ครั้ง/นาที และ `/public/*` 60 ครั้ง/นาที ([04 §8](../04-api-design.md)) **ต้องเสร็จก่อนเปิดระบบให้คนนอกเข้า**

**Acceptance**

- [ ] เกินแล้วได้ `429 RATE_LIMITED` ในรูปแบบ error ปกติ
- [ ] ทุก request ผ่าน Next rewrite ก่อน จึงต้องระบุวิธีหา IP จริงของลูกค้า และ client ปลอม header เพื่อหลบไม่ได้ บันทึกวิธีใน `docs/04`
- [ ] หน้า portal ที่ poll ทุก 15 วินาทีใช้งานได้โดยไม่ติด limit

### S4-05 · `feat(repair): add approval saga`

- **Issue:** [#59](https://github.com/Mendwells/mendwells/issues/59)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-32, FR-41
- **ขึ้นกับ:** S2-02, S3-04, S3-07, S4-01

`POST /public/tickets/:token/quotation/approve` ตามขั้นตอนใน [04 §5](../04-api-design.md) และ [ADR-0004](../adr/0004-stock-deduction.md) หัวใจของระบบ

**Acceptance**

- [ ] สต็อกพอ → ใบ `APPROVED`, ticket `IN_PROGRESS`, สต็อกลดตามรายการ และ log บอกว่าลูกค้าเป็นผู้ทำ
- [ ] ไม่พอ → `409 INSUFFICIENT_STOCK` ใบกลับเป็น `SENT` และไม่มีการตัดสต็อก
- [ ] inventory ไม่ตอบ → `202` และใบค้างที่ `APPROVING` ให้ S4-06 ทำต่อ
- [ ] กดซ้ำหรือสองแท็บพร้อมกัน ตัดสต็อกครั้งเดียว
- [ ] อนุมัติใบเฉพาะเมื่อได้ `DEDUCTED` ไม่ใช่แค่ HTTP 200
- [ ] ตัดสินวิธีเก็บ `stock_issue` ก่อน (04 §5 พูดถึง แต่ตารางใน [03 §5](../03-database.md) ยังไม่มีคอลัมน์) แล้วแก้เอกสารให้ตรงกัน

### S4-06 · `feat(repair): add approval reconciler`

- **Issue:** [#60](https://github.com/Mendwells/mendwells/issues/60)
- **Labels:** `type:feature` `svc:repair` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-41
- **ขึ้นกับ:** S4-05

job ใน repair ที่หาใบค้าง `APPROVING` แล้วเรียก inventory ซ้ำด้วย key เดิมจนจบ ([04 §5](../04-api-design.md))

**Acceptance**

- [ ] inventory กลับมาแล้วใบที่ค้างจบเองโดยไม่ตัดสต็อกซ้ำ
- [ ] ใช้ค่า `APPROVAL_RECONCILE_INTERVAL_SECONDS` และ `APPROVAL_STUCK_AFTER_SECONDS` จาก env
- [ ] ใบหนึ่ง error แล้วใบอื่นยังทำต่อ และรันซ้อนกันแล้วผลไม่ซ้ำ
- [ ] ปิด service แล้ว job หยุดเรียบร้อย ไม่ค้าง process

### S4-07 · `test(repair): cover approval saga failures`

- **Issue:** [#61](https://github.com/Mendwells/mendwells/issues/61)
- **Labels:** `type:chore` `svc:repair` `svc:inventory` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-32, FR-41
- **ขึ้นกับ:** S4-05, S4-06

ชุด test ความล้มเหลวของการอนุมัติ ครบทุกแถวในตาราง "เหตุการณ์ที่ต้องรอดได้" ของ [04 §5](../04-api-design.md)

**Acceptance**

- [ ] inventory ล่ม, ตอบช้าเกิน timeout, ตัดแล้วแต่ตอบไม่ถึง และ repair หยุดก่อน TX2
- [ ] กดอนุมัติพร้อมกันหลายครั้ง และ reconciler ทำงานพร้อมกับลูกค้ากดซ้ำ
- [ ] ทุกกรณีจบแล้วสต็อกลดครั้งเดียว และ `stock_qty` ตรงกับผลรวมของ ledger

### S4-08 · `feat(inventory): add stock release`

- **Issue:** [#62](https://github.com/Mendwells/mendwells/issues/62)
- **Labels:** `type:feature` `svc:inventory` `priority:should` `sprint:4`
- **Owner:** qonnow
- **Requirement:** FR-41
- **ขึ้นกับ:** S3-07

`POST /internal/stock/deductions/:key/release` เตรียมไว้สำหรับ Q1 ใน [04 §9](../04-api-design.md) ยังไม่มีใครเรียกใช้ใน MVP

**Acceptance**

- [ ] คืนของครบตามที่ตัดจริง และมี stock movement ฝั่งบวก
- [ ] เรียกซ้ำได้ `RELEASED` และไม่คืนซ้ำ; key ที่ไม่มี → `404`
- [ ] ตัดสต็อกด้วย key ที่คืนไปแล้วได้ `RELEASED` และไม่ตัดใหม่
- [ ] response ตรงตาม schema (มี contract test)

### S4-09 · `feat(inventory): add low stock alert`

- **Issue:** [#63](https://github.com/Mendwells/mendwells/issues/63)
- **Labels:** `type:feature` `svc:inventory` `svc:web` `priority:should` `sprint:4`
- **Owner:** qonnow
- **Requirement:** FR-43
- **ขึ้นกับ:** S2-09, S3-08

ตัวกรอง `GET /parts?lowStock=true` พร้อมป้ายเตือนในหน้าอะไหล่ และปรับหน้า ledger ให้รู้ว่าแถวไหนมาจากการอนุมัติ

**Acceptance**

- [ ] อะไหล่ที่สต็อกไม่เกินจุดสั่งซื้อแสดงเป็น "ใกล้หมด" และกรองดูเฉพาะกลุ่มนี้ได้
- [ ] แถวที่ตัดจากการอนุมัติบอก ticket ที่เกี่ยวข้องและกดไปดูได้
- [ ] อะไหล่ที่ปิดใช้งานแล้วไม่ขึ้นเตือน

### S4-10 · `feat(web): add customer portal status page`

- **Issue:** [#64](https://github.com/Mendwells/mendwells/issues/64)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:4`
- **Owner:** SaBo4K
- **Requirement:** FR-50, FR-51
- **ขึ้นกับ:** S1-11, S1-12, S4-01, S4-03

หน้า `/track/[token]` ที่ลูกค้าเปิดจาก QR เห็นสถานะและ timeline โดยไม่ต้อง login เริ่มด้วยข้อมูลตัวอย่างจาก schema ของ S4-01 ได้

**Acceptance**

- [ ] สถานะอัปเดตเองทุกประมาณ 15 วินาที และหยุดเมื่อปิดหรือซ่อนแท็บ
- [ ] token ผิดแสดงหน้าไม่พบ โดยไม่บอกว่ามี ticket หรือไม่
- [ ] ใช้งานได้ที่จอ 360 px ปุ่มสูงอย่างน้อย 44 px ข้อความภาษาไทย
- [ ] หน้านี้ไม่ถูกเก็บใน search engine และไม่ส่ง token ไปเว็บอื่นผ่าน referrer

### S4-11 · `feat(web): add quotation approval to the portal`

- **Issue:** [#65](https://github.com/Mendwells/mendwells/issues/65)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:4`
- **Owner:** SaBo4K
- **Requirement:** FR-32, FR-52, FR-53
- **ขึ้นกับ:** S4-02, S4-05, S4-10

ลูกค้าดูใบเสนอราคาแล้วกดอนุมัติหรือปฏิเสธบนมือถือ ([04 §5](../04-api-design.md) หัวข้อฝั่ง portal)

**Acceptance**

- [ ] เห็นรายการ ค่าแรง VAT และยอดรวม และมีขั้นยืนยันก่อนอนุมัติ
- [ ] ปฏิเสธพร้อมใส่เหตุผลหรือไม่ใส่ก็ได้
- [ ] ได้ `202` → แสดง "กำลังยืนยันการอนุมัติ" แล้ว poll จนสถานะเปลี่ยน
- [ ] สต็อกไม่พอ → แสดง "ร้านกำลังตรวจสอบอะไหล่" ไม่ใช่หน้า error
- [ ] กดปุ่มรัวๆ หรือเน็ตหลุดแล้วกดใหม่ ไม่เกิดผลซ้ำ

### S4-12 · `feat(repair): let staff approve on behalf of the customer`

- **Issue:** [#66](https://github.com/Mendwells/mendwells/issues/66)
- **Labels:** `type:feature` `svc:repair` `priority:should` `sprint:4`
- **Owner:** KumPong
- **Requirement:** FR-32
- **ขึ้นกับ:** S4-05

[04 §6](../04-api-design.md) ให้ STAFF และ ADMIN อนุมัติแทนลูกค้าได้ (เช่น ลูกค้าโทรมา) แต่ **ยังไม่ได้กำหนด endpoint** ต้องตกลง path ก่อนเขียน

**Acceptance**

- [ ] เพิ่ม endpoint ใน `docs/04` และ schema ใน `contracts` แล้ว
- [ ] ต้องใส่ remark และใช้ saga เดียวกับ S4-05 ไม่เขียนทางลัด
- [ ] log บอกว่าพนักงานคนไหนเป็นผู้กด; TECHNICIAN ทำไม่ได้

### S4-13 · `feat(web): show approval problems to staff`

- **Issue:** [#67](https://github.com/Mendwells/mendwells/issues/67)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:4`
- **Owner:** SaBo4K
- **Requirement:** FR-32, FR-41
- **ขึ้นกับ:** S3-09, S4-05

หน้า ticket ต้องบอกพนักงานเมื่อการอนุมัติติดปัญหา (Q2 ใน [04 §9](../04-api-design.md)) และมีปุ่มอนุมัติแทนถ้าทำ S4-12

**Acceptance**

- [ ] ใบที่ค้าง `APPROVING` นานเกินปกติ และใบที่ถูกตีกลับเพราะสต็อกไม่พอ แสดงเป็นคำเตือนที่เห็นชัด
- [ ] คำเตือนบอกว่าต้องทำอะไรต่อ เช่น เติมสต็อกแล้วให้ลูกค้ากดอีกครั้ง
- [ ] แก้ปัญหาแล้วคำเตือนหายเอง

### S4-14 · `chore(repo): verify m2 demo flow`

- **Issue:** [#68](https://github.com/Mendwells/mendwells/issues/68)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:4`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S4-03, S4-04, S4-06, S4-07, S4-11, S4-13

ตรวจรับ M2: เล่น flow 5 ขั้นใน [00 §5](../00-overview.md) ได้จริง และตัดสิน Q1 กับ Q2 ใน [04 §9](../04-api-design.md)

**Acceptance**

- [ ] เล่น flow ครบบน `docker compose --profile full` โดยเปิดหน้าลูกค้าจากมือถือหรือจอ 360 px
- [ ] หยุด inventory ระหว่างอนุมัติ แล้วเปิดกลับ ระบบจบงานเองและสต็อกลดครั้งเดียว
- [ ] คำตอบของ Q1 และ Q2 บันทึกใน `docs/04` แล้ว

---

## Sprint 5 · Polish

เป้าหมาย: พร้อมใช้เป็นพอร์ต

### S5-01 · `feat: seed consistent demo data across services`

- **Issue:** [#69](https://github.com/Mendwells/mendwells/issues/69)
- **Labels:** `type:feature` `svc:infra` `priority:must` `sprint:5`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S1-02, S1-08, S2-09, S3-04

`pnpm db:seed` ให้ข้อมูลตัวอย่างที่ตรงกันทุก service ตาม [03 §13](../03-database.md) Bon ช่วยดูส่วน customer และ inventory

**Acceptance**

- [ ] มีผู้ใช้ 3 บทบาท ลูกค้าประมาณ 10 ราย อะไหล่ประมาณ 30 รายการ และ ticket ครบทุกสถานะ รวมใบที่รอลูกค้าอนุมัติ
- [ ] UUID ที่ใช้ร่วมกันอยู่ที่เดียว และรันซ้ำแล้วข้อมูลไม่ซ้ำ
- [ ] สต็อกเริ่มต้นมีแถวใน ledger ให้ผลรวมตรงกัน
- [ ] ข้อมูลทั้งหมดเป็นข้อมูลสมมติ และ seed ไม่รันใน production

### S5-02 · `test(e2e): cover the main repair flow`

- **Issue:** [#70](https://github.com/Mendwells/mendwells/issues/70)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:5`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S4-11, S5-01

ตั้ง Playwright ที่ `e2e/` และทำ E2E-1, E2E-2 และ E2E-3 ใน [07 §4](../07-testing-strategy.md)

**Acceptance**

- [ ] E2E-1 ตั้งแต่สร้าง ticket จนส่งมอบ รวมหน้าลูกค้าขนาดมือถือ ผ่าน
- [ ] E2E-2 ปฏิเสธแล้วอนุมัติใบ v2 และ E2E-3 token มั่วได้ 404 ผ่าน
- [ ] รันใน CI บน `docker compose --profile full` และเก็บ trace ตอนแดง

### S5-03 · `test(e2e): cover service outages`

- **Issue:** [#71](https://github.com/Mendwells/mendwells/issues/71)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:5`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S4-06, S5-02

ทำ E2E-4 และ E2E-5 ใน [07 §4](../07-testing-strategy.md): หยุด inventory ระหว่างอนุมัติ และหยุด media

**Acceptance**

- [ ] inventory กลับมาแล้ว ticket เป็น `IN_PROGRESS` เอง และสต็อกลดครั้งเดียว
- [ ] media ล่มแล้วหน้าลูกค้ายังเห็นสถานะและราคา
- [ ] test เปิด service ที่หยุดไว้กลับเสมอ แม้ test แดง

### S5-04 · `feat(repair): support additional quotations`

- **Issue:** [#72](https://github.com/Mendwells/mendwells/issues/72)
- **Labels:** `type:feature` `svc:repair` `svc:web` `priority:should` `sprint:5`
- **Owner:** KumPong
- **Requirement:** FR-34
- **ขึ้นกับ:** S3-05, S4-05

พบงานเพิ่มระหว่างซ่อม ทำใบแบบ `ADDITIONAL` ส่งให้ลูกค้าอนุมัติอีกรอบ ([ADR-0003](../adr/0003-quotation-versioning.md)) **ต้องตัดสินก่อน:** ลูกค้าปฏิเสธใบเพิ่มแล้ว ticket ควรไปสถานะไหน เพราะตารางตอนนี้พาไป `DIAGNOSING` ซึ่งยกเลิกงานได้ทั้งที่สต็อกใบแรกถูกตัดแล้ว (เกี่ยวกับ Q1)

**Acceptance**

- [ ] บันทึกผลการตัดสินใน [04 §6](../04-api-design.md) และ `TICKET_TRANSITIONS` ตรงกัน
- [ ] ใบเพิ่มมีเฉพาะรายการที่เพิ่ม และตัดสต็อกเฉพาะรายการในใบนั้น
- [ ] ยอดรวมของ ticket เท่ากับผลรวมของใบที่ `APPROVED` ทั้งหมด

### S5-05 · `feat(web): add users admin page`

- **Issue:** [#73](https://github.com/Mendwells/mendwells/issues/73)
- **Labels:** `type:feature` `svc:web` `priority:must` `sprint:5`
- **Owner:** qonnow
- **Requirement:** FR-02
- **ขึ้นกับ:** S1-02, S1-11, S1-12

หน้าให้ ADMIN จัดการผู้ใช้ schema อยู่ใน `schemas/auth.ts` แล้ว ไม่ต้องรอ Sprint 5 ถ้างานอื่นของ Bon ว่าง

**Acceptance**

- [ ] เพิ่มผู้ใช้ แก้ชื่อและบทบาท ปิดใช้งาน และตั้งรหัสผ่านใหม่ได้
- [ ] email ซ้ำแสดงข้อความที่ช่อง email
- [ ] คนที่ไม่ใช่ ADMIN ไม่เห็นเมนูและเปิดหน้านี้ไม่ได้

### S5-06 · `feat(contracts): add attachment schemas`

- **Issue:** [#74](https://github.com/Mendwells/mendwells/issues/74)
- **Labels:** `type:feature` `svc:media` `priority:should` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** FR-25
- **ขึ้นกับ:** S0-11

PR แบบ contract-first ของรูปแนบ เขียนที่ `schemas/media.ts` ตาม [04 §3](../04-api-design.md) ฝั่ง media

**Acceptance**

- [ ] มี schema ของรายการรูป ผลการอัปโหลด และการแก้ caption กับการเปิดให้ลูกค้าเห็น
- [ ] จำกัดชนิดไฟล์และขนาดด้วยค่าคงที่เดียวที่ web และ media ใช้ร่วมกัน

### S5-07 · `feat(media): add attachment upload and listing`

- **Issue:** [#75](https://github.com/Mendwells/mendwells/issues/75)
- **Labels:** `type:feature` `svc:media` `priority:should` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** FR-25
- **ขึ้นกับ:** S5-06

สร้างตาราง `ticket_attachments` ([03 §7](../03-database.md)) ต่อ MinIO และทำ endpoint ของ media ทั้งสามตัว ([ADR-0007](../adr/0007-attachment-storage.md)) ตอน dev เปิด MinIO ด้วย `docker compose --profile storage`

**Acceptance**

- [ ] รับเฉพาะ JPEG, PNG และ WebP ไม่เกิน 5 MB โดยดูเนื้อไฟล์จริง ไม่เชื่อนามสกุลหรือ header
- [ ] รูปใหม่ยังไม่เปิดให้ลูกค้าเห็นจนกว่าพนักงานจะเปิด
- [ ] DB เก็บแค่ `storage_key` และลิงก์ดูรูปหมดอายุเอง
- [ ] อัปโหลดล้มเหลวกลางทางแล้วไม่มีแถวที่ไม่มีไฟล์

### S5-08 · `feat(media): add internal media listing`

- **Issue:** [#76](https://github.com/Mendwells/mendwells/issues/76)
- **Labels:** `type:feature` `svc:media` `priority:should` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** FR-25, FR-52
- **ขึ้นกับ:** S5-07

`GET /internal/media?ticketId=&visible=` ให้ gateway ใช้ประกอบหน้า portal

**Acceptance**

- [ ] response ตรงตาม schema ใน `schemas/internal.ts` (มี contract test) และเรียกได้เฉพาะ `iss=gateway`
- [ ] `visible=true` ไม่มีรูปที่ยังไม่เปิดให้ลูกค้าหลุดออกมา
- [ ] ticket ที่ไม่มีรูปได้ `data: []`

### S5-09 · `feat(gateway): check ticket access for attachments`

- **Issue:** [#77](https://github.com/Mendwells/mendwells/issues/77)
- **Labels:** `type:feature` `svc:gateway` `priority:should` `sprint:5`
- **Owner:** KumPong
- **Requirement:** FR-25, FR-52
- **ขึ้นกับ:** S2-06, S4-03, S5-07, S5-08

ตอนนี้ gateway ตอบ `403` ให้ TECHNICIAN ทุกกรณีของรูปแนบ ([04 §2](../04-api-design.md)) งานนี้เปลี่ยนเป็นถาม repair ว่าเป็นงานของช่างคนนั้นไหม และทดสอบรูปจริงในหน้า public

**Acceptance**

- [ ] TECHNICIAN ใช้รูปแนบได้เฉพาะงานที่ได้รับมอบหมาย; ticket ที่ไม่มีจริง → `404`
- [ ] `PATCH /attachments/:id` ไม่มี ticket id ใน path ต้องกำหนดวิธีตรวจสิทธิ์และบันทึกใน `docs/04`
- [ ] หน้า public มีเฉพาะรูปที่เปิดให้ลูกค้า และ media ล่มแล้วยังตอบได้
- [ ] ลบข้อความ "ชั่วคราว" ใน `docs/04` แล้ว

### S5-10 · `feat(web): add photo upload and gallery`

- **Issue:** [#78](https://github.com/Mendwells/mendwells/issues/78)
- **Labels:** `type:feature` `svc:web` `priority:should` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** FR-25, FR-52
- **ขึ้นกับ:** S3-09, S4-10, S5-07, S5-09

อัปโหลดรูปจุดเสียหายในหน้า ticket เลือกว่าให้ลูกค้าเห็นไหม และแสดงรูปในหน้า portal

**Acceptance**

- [ ] ถ่ายหรือเลือกรูปจากมือถือได้ และเห็นความคืบหน้า
- [ ] ไฟล์ผิดชนิดหรือใหญ่เกินแจ้งก่อนอัปโหลด
- [ ] ลิงก์รูปหมดอายุแล้วโหลดใหม่ได้โดยไม่ต้องรีเฟรชทั้งหน้า
- [ ] ไม่มีรูปหรือ media ล่ม หน้ายังใช้งานได้

### S5-11 · `feat(web): add ticket qr and printable receipt`

- **Issue:** [#79](https://github.com/Mendwells/mendwells/issues/79)
- **Labels:** `type:feature` `svc:web` `priority:should` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** FR-60
- **ขึ้นกับ:** S3-09, S4-10

QR ของหน้า ticket และหน้าพิมพ์ใบรับซ่อม ถ้าทีมตัดงานนี้ ให้เหลือ QR บนจอไว้อย่างน้อย ([06 §2](../06-roadmap.md))

**Acceptance**

- [ ] สแกน QR ด้วยมือถือแล้วเปิด `/track/<public_token>` ของงานนั้นได้
- [ ] ใบรับซ่อมมีรหัสงาน ลูกค้า อุปกรณ์ อาการ วันที่ และ QR พิมพ์แล้วพอดีหน้า ไม่มีเมนูติดมา
- [ ] สร้าง QR ในระบบเอง ไม่ส่ง token ไปเว็บสร้าง QR ภายนอก

### S5-12 · `fix(web): polish mobile and accessibility`

- **Issue:** [#80](https://github.com/Mendwells/mendwells/issues/80)
- **Labels:** `type:chore` `svc:web` `priority:must` `sprint:5`
- **Owner:** SaBo4K
- **Requirement:** N/A
- **ขึ้นกับ:** S4-11, S5-11

ไล่ดูทุกหน้าบนมือถือ ตามข้อ UX ใน [01 §3](../01-requirements.md) ไม่ต้องรอ S5-11 ถ้าทีมตัดงานนั้น

**Acceptance**

- [ ] หน้าลูกค้าใช้งานได้ที่ 360 px ไม่มีการเลื่อนแนวนอน และปุ่มสูงอย่างน้อย 44 px
- [ ] หน้าพนักงานใช้งานหลักได้บนมือถือ
- [ ] ใช้คีย์บอร์ดกรอกฟอร์มและกดปุ่มได้ และสีอ่านออก

### S5-13 · `chore(infra): prepare deployment`

- **Issue:** [#81](https://github.com/Mendwells/mendwells/issues/81)
- **Labels:** `type:chore` `svc:infra` `priority:could` `sprint:5`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S4-04, S4-14

เลือกผู้ให้บริการและทดลอง deploy ตาม [02 §10](../02-architecture.md) และ [08 §5](../08-cicd-and-git-workflow.md) ถ้าค่าใช้จ่ายไม่คุ้ม ให้เลือก demo ในเครื่องแล้วปิด Issue นี้พร้อมเหตุผล

**Acceptance**

- [ ] เช็กราคาและข้อจำกัดล่าสุดแล้วบันทึกว่าจะ deploy จริงหรือ demo ในเครื่อง
- [ ] ถ้า deploy: secret อยู่ในผู้ให้บริการเท่านั้น, migration รันตอน deploy และมีเฉพาะ web กับ gateway ที่เข้าได้จากภายนอก
- [ ] ถ้า demo ในเครื่อง: คนใหม่ทำตาม README แล้วเปิดระบบได้ครบ

---

## Sprint 6 · Release

เป้าหมาย: ปล่อย v1.0.0 (M3) และงานเสริม

### S6-01 · `test(repo): run the release regression`

- **Issue:** [#82](https://github.com/Mendwells/mendwells/issues/82)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:6`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S5-03, S5-05, S5-12

ทดสอบครบก่อนปล่อย ตาม [07 §6](../07-testing-strategy.md)

**Acceptance**

- [ ] ไล่ Acceptance ของ FR ระดับ Must ทุกข้อใน [01](../01-requirements.md) แล้วผ่าน
- [ ] ทดสอบบนมือถือจริง 2 เครื่อง และ E2E ผ่านทั้งหมด
- [ ] ไม่มี bug ระดับ `priority:must` ค้างอยู่

### S6-02 · `chore(infra): deploy production`

- **Issue:** [#83](https://github.com/Mendwells/mendwells/issues/83)
- **Labels:** `type:chore` `svc:infra` `priority:could` `sprint:6`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S5-13, S6-01

Deploy จริงตามผลของ S5-13 ถ้าทีมเลือก demo ในเครื่อง ให้ปิด Issue นี้ได้เลย

**Acceptance**

- [ ] `/api/v1/health/all` ของ production เป็น `ok` ทุก service
- [ ] เล่น flow หลักบน production ได้ครบ และเข้า service ภายในจากภายนอกไม่ได้
- [ ] ไม่มีบัญชีทดลองที่รหัสผ่านเดาได้ และ login ชั่วคราวของ dev ไม่ทำงาน

### S6-03 · `docs(repo): finish the portfolio readme`

- **Issue:** [#84](https://github.com/Mendwells/mendwells/issues/84)
- **Labels:** `type:docs` `svc:infra` `priority:must` `sprint:6`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S4-14, S5-12

ทำ README ให้คนที่ไม่รู้จักโปรเจคเข้าใจและลองเล่นได้

**Acceptance**

- [ ] มีภาพหน้าจอ GIF ของ flow อนุมัติ และ diagram สถาปัตยกรรม
- [ ] ทำตามขั้นตอนในเครื่องเปล่าแล้วเปิดระบบพร้อมข้อมูลตัวอย่างได้
- [ ] ไม่มีข้อมูลลูกค้าจริงหรือ secret ในภาพ

### S6-04 · `docs(repo): record the demo video`

- **Issue:** [#85](https://github.com/Mendwells/mendwells/issues/85)
- **Labels:** `type:docs` `svc:infra` `priority:should` `sprint:6`
- **Owner:** qonnow
- **Requirement:** N/A
- **ขึ้นกับ:** S6-01

วิดีโอสั้นเล่า flow 5 ขั้นใน [00 §5](../00-overview.md) และช่วยตรวจเอกสารให้ตรงกับระบบจริง

**Acceptance**

- [ ] เห็นทั้งฝั่งพนักงาน มือถือลูกค้า และสต็อกที่ลดลง
- [ ] มีช่วง inventory ล่มแล้วระบบทำต่อเอง
- [ ] README มีลิงก์วิดีโอ

### S6-05 · `fix(web): apply ui feedback`

- **Issue:** [#86](https://github.com/Mendwells/mendwells/issues/86)
- **Labels:** `type:chore` `svc:web` `priority:should` `sprint:6`
- **Owner:** SaBo4K
- **Requirement:** N/A
- **ขึ้นกับ:** S6-01

แก้หน้าจอตามผลทดสอบของ S6-01 และคนที่ได้ลองใช้

**Acceptance**

- [ ] รวบรวม feedback ไว้ใน Issue นี้ พร้อมระบุว่าข้อไหนแก้และข้อไหนไม่แก้เพราะอะไร
- [ ] ข้อที่เลือกแก้เสร็จแล้ว และ E2E ยังผ่าน

### S6-06 · `chore(repo): release v1.0.0`

- **Issue:** [#87](https://github.com/Mendwells/mendwells/issues/87)
- **Labels:** `type:chore` `svc:infra` `priority:must` `sprint:6`
- **Owner:** KumPong
- **Requirement:** N/A
- **ขึ้นกับ:** S6-01, S6-03

ตรวจรับ M3 และปล่อย v1.0.0 ตาม [08 §7](../08-cicd-and-git-workflow.md)

**Acceptance**

- [ ] เกณฑ์ M3 ใน [06 §3](../06-roadmap.md) ผ่านครบ
- [ ] มี GitHub Release `v1.0.0` พร้อม release notes
- [ ] งานที่ตัดออกถูกปิดพร้อมเหตุผล หรือย้ายออกจาก milestone

### S6-07 · `feat(web): export quotations as pdf`

- **Issue:** [#88](https://github.com/Mendwells/mendwells/issues/88)
- **Labels:** `type:feature` `svc:web` `svc:repair` `priority:could` `sprint:6`
- **Owner:** ยังไม่กำหนด
- **Requirement:** FR-61
- **ขึ้นกับ:** S3-05

งานเสริม ทำเมื่อ Must และ Should เสร็จแล้วเท่านั้น

**Acceptance**

- [ ] PDF มีรายการ VAT และยอดตรงกับใบในระบบ และภาษาไทยแสดงถูกต้อง
- [ ] ดาวน์โหลดใบเวอร์ชันเก่าได้

### S6-08 · `feat(repair): send line notifications`

- **Issue:** [#89](https://github.com/Mendwells/mendwells/issues/89)
- **Labels:** `type:feature` `svc:repair` `priority:could` `sprint:6`
- **Owner:** ยังไม่กำหนด
- **Requirement:** FR-62
- **ขึ้นกับ:** S4-05

งานเสริม ต้องเช็กเงื่อนไขและค่าใช้จ่ายล่าสุดของ LINE Messaging API และออกแบบวิธีผูกบัญชีลูกค้าก่อนเริ่ม

**Acceptance**

- [ ] เขียน ADR ว่า service ไหนเป็นคนส่ง และผูกบัญชี LINE ของลูกค้าอย่างไร
- [ ] ส่งแจ้งเตือนเมื่อมีใบเสนอราคาและเมื่อซ่อมเสร็จ
- [ ] LINE ล่มแล้วงานหลักของร้านไม่สะดุด และ token ของ LINE ไม่อยู่ใน repo

### S6-09 · `feat(web): add summary dashboard`

- **Issue:** [#90](https://github.com/Mendwells/mendwells/issues/90)
- **Labels:** `type:feature` `svc:web` `svc:repair` `priority:could` `sprint:6`
- **Owner:** ยังไม่กำหนด
- **Requirement:** FR-63
- **ขึ้นกับ:** S3-09, S4-05

งานเสริม หน้าแรกของพนักงานสรุปงานค้างและรายได้ ต้องเพิ่ม endpoint สรุปใน `docs/04` ก่อน

**Acceptance**

- [ ] จำนวนงานแต่ละสถานะและงานที่รอลูกค้าอนุมัติตรงกับข้อมูลจริง
- [ ] รายได้คิดจากงานที่ส่งมอบแล้ว ตามเวลา `Asia/Bangkok`
- [ ] TECHNICIAN ไม่เห็นรายได้
