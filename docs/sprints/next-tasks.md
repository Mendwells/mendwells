# งานถัดไปของแต่ละคน

เปิดไฟล์นี้ก่อนเริ่มงาน หาชื่อตัวเอง แล้วทำจากบนลงล่าง ข้อมูล ณ 15 ธันวาคม 2026 (หลัง merge PR #14)

- ไฟล์นี้บอกแค่ **ลำดับ** และ **สิ่งที่ต้องรู้ก่อนเริ่ม** ส่วนรายละเอียดและ Acceptance อยู่ใน [รายการ Issue](sprint-0-1-issues.md) ค้นด้วยรหัส เช่น `S1-07`
- สถานะงานดูที่ [Issue บน GitHub](https://github.com/Mendwells/mendwells/issues) เลข `#` หลังรหัสงานใช้ตั้งชื่อ branch เช่น `feat/24-device-lookup`
- **ไม่มีกำหนดส่ง** Sprint เป็นแค่ลำดับงาน ทำตามเวลาที่สะดวก
- วิธีแตก branch จนถึงเปิด PR อยู่ใน [11 §6](../11-onboarding.md)

## ตอนนี้ระบบมีอะไรแล้ว

- `pnpm dev` เปิดครบทุก service และ `/api/v1/health/all` ผ่าน web ได้ `ok` ทุกตัว
- Schema ของ internal API ครบทุก endpoint และ schema ของ auth/users อยู่ใน `packages/contracts`
- `service-kit` พร้อมใช้: error envelope, ตรวจ internal JWT, เรียก service อื่น และหน้า `/docs` ของทุก service
- gateway ส่ง request ไปถึงทุก service แล้ว และมี [login ชั่วคราว](../11-onboarding.md#login-ใน-dev) ให้ใช้ใน dev

**ยังไม่มี:** ตารางใน database, endpoint จริงของทุก service และหน้าเว็บ (มีแค่หน้าเปล่า)

## ใครรอใคร

| งาน                       | รอ                                     |
| ------------------------- | -------------------------------------- |
| S0-13 ตรวจรับ M0 (KumPong) | S0-10 ของ Bon และ S0-11 ของพี่นอร์ท       |
| S1-10 หน้าลูกค้า (Bon)       | S1-11 และ S1-12 ของพี่นอร์ท               |
| ปิด S1-13 login (พี่นอร์ท)    | S1-03 และ S1-04 ของ KumPong (เริ่มก่อนได้) |

งานอื่นใน Sprint 1 ไม่ต้องรอคนอื่น

## KumPong

S0-01 ถึง S0-09 และ S1-01 เสร็จแล้ว

| ลำดับ | งาน                                                                                         | สิ่งที่ต้องรู้ก่อนเริ่ม                                                                                                                                                                                                                                                  |
| ---- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | แจ้ง Bon และพี่นอร์ท                                                                            | พี่นอร์ทยังเลือกเป็น assignee ไม่ได้ ให้เช็กคำเชิญเข้า org แล้วใส่ชื่อใน #16, #17, #28, #29, #30 และงาน Sprint 2–6: #42, #43, #53, #64, #65, #67, #74, #75, #76, #78, #79, #80, #86 · ส่งลิงก์ไฟล์นี้ให้ · ตัดสินใจกับพี่นอร์ทว่า `apps/web` จะใช้ Vitest ตั้งแต่ S1-12 ไหม (ตอนนี้ยังไม่มีตัวรัน test) |
| 2    | **S1-02** [#19](https://github.com/Mendwells/mendwells/issues/19) identity: users           | Schema มีแล้วใน `schemas/auth.ts` เพิ่มตารางตาม [02 §5.2](../02-architecture.md) แนะนำให้ seed ใช้ UUID และ email เดียวกับ `DEV_USERS` ใน `dev-auth.route.ts`                                                                                                          |
| 3    | **S1-03** [#20](https://github.com/Mendwells/mendwells/issues/20) identity: login/logout/me | `/auth/login` ต้องใส่ `requireRole("PUBLIC")` เอง เพราะ `requireRole()` ไม่ให้ `PUBLIC` ผ่านถ้าไม่ระบุ · ใน dev ถ้ายิงผ่าน gateway จะเจอ login ชั่วคราวจนกว่าจะทำ S1-04 จึงให้ทดสอบที่ identity ด้วย `app.request()`                                                              |
| 4    | **S1-04** [#21](https://github.com/Mendwells/mendwells/issues/21) gateway: session จริง      | ลบ login ชั่วคราวในงานนี้ แล้วแจ้งพี่นอร์ทให้ทดสอบ S1-13 กับของจริง                                                                                                                                                                                                        |
| 5    | **S1-05** [#22](https://github.com/Mendwells/mendwells/issues/22) repair: database schema   | ไม่ขึ้นกับข้อ 2–4 สลับขึ้นมาทำก่อนได้ ต้องเสร็จก่อน Sprint 2                                                                                                                                                                                                                |
| —    | **S0-13** [#18](https://github.com/Mendwells/mendwells/issues/18) ตรวจรับ M0                 | ทำเมื่อ Bon และพี่นอร์ทตั้งเครื่องเสร็จ ไม่ต้องหยุดรอ ทำข้อ 2 ไปก่อนได้                                                                                                                                                                                                        |

งานรีวิว: KumPong เป็นคนรีวิว PR ของ Bon และพี่นอร์ทเป็นหลัก ([05 §6](../05-team-and-ownership.md))

## Bon (`@qonnow`)

| ลำดับ | งาน                                                                                         | สิ่งที่ต้องรู้ก่อนเริ่ม                                                                                                                                                                                                                                        |
| ---- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **S0-10** [#15](https://github.com/Mendwells/mendwells/issues/15) ตั้งเครื่องและอ่านสัญญา         | ทำตาม [11](../11-onboarding.md) แล้วอ่านส่วน customer และ inventory ใน [04 §4](../04-api-design.md) อยากแก้ตรงไหนให้เปิด Issue ก่อนเริ่มเขียนโค้ด                                                                                                               |
| 2    | **S1-07** [#24](https://github.com/Mendwells/mendwells/issues/24) `/internal/devices/:id`   | **ทำก่อน CRUD** เพราะ repair ต้องใช้ · schema มีแล้วใน `schemas/internal.ts` · ตัวอย่าง route ของ endpoint นี้อยู่ใน [02 §5.1](../02-architecture.md) · สร้างตาราง `customers` และ `devices` ตาม [02 §5.2](../02-architecture.md) และ [03 §4](../03-database.md) |
| 3    | **S1-06** [#23](https://github.com/Mendwells/mendwells/issues/23) contract: customer/device | เขียนที่ `schemas/customer.ts` เปิดเป็น PR แยก ก่อนเริ่ม S1-08 ดู `schemas/auth.ts` เป็นตัวอย่างได้                                                                                                                                                               |
| 4    | **S1-08** [#25](https://github.com/Mendwells/mendwells/issues/25) CRUD ลูกค้าและอุปกรณ์         | TECHNICIAN อ่านได้อย่างเดียว · ลองผ่าน `localhost:3000/api/v1/customers` ได้ด้วย login ชั่วคราว                                                                                                                                                               |
| 5    | **S1-09** [#26](https://github.com/Mendwells/mendwells/issues/26) `/internal/search`        | schema มีแล้วใน `schemas/internal.ts` ค่าที่ค้นต้องตัดช่องว่างและขีดแบบเดียวกับตอนบันทึก                                                                                                                                                                            |
| 6    | **S1-10** [#27](https://github.com/Mendwells/mendwells/issues/27) หน้าลูกค้าและอุปกรณ์           | รอ S1-11 และ S1-12 ระหว่างรอเตรียม `schemas/part.ts` ของ Sprint 2 ได้                                                                                                                                                                                   |

อ่านเพิ่มเมื่อเริ่มเขียน test: [07 §2–3](../07-testing-strategy.md)

## พี่นอร์ท (`@SaBo4K`)

| ลำดับ | งาน                                                                                         | สิ่งที่ต้องรู้ก่อนเริ่ม                                                                                                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **S0-11** [#16](https://github.com/Mendwells/mendwells/issues/16) ตั้งเครื่องและอ่านสัญญา         | ทำตาม [11](../11-onboarding.md) แล้วอ่าน [02 §8](../02-architecture.md) และส่วน media ใน [04 §4](../04-api-design.md)                                                                                                         |
| 2    | **S0-12** [#17](https://github.com/Mendwells/mendwells/issues/17) เลือก UI kit               | ตัวเลือกตั้งต้นคือ shadcn สรุปเหตุผลใน Issue และให้ทีมเห็นชอบก่อนเริ่ม S1-11                                                                                                                                                             |
| 3    | **S1-12** [#29](https://github.com/Mendwells/mendwells/issues/29) API client                | ไม่ต้องรอ UI kit ทำระหว่างรอทีมตอบ S0-12 ได้ · signature ที่ตกลงไว้อยู่ใน [ADR-0002](../adr/0002-api-contract.md) หัวข้อ "Client ของ web" · `apps/web` ยังไม่มีตัวรัน test ให้ตกลงกับ KumPong ก่อนว่าจะเพิ่ม Vitest ใน PR นี้ไหม · **Bon รองานนี้อยู่** |
| 4    | **S1-11** [#28](https://github.com/Mendwells/mendwells/issues/28) layout, เมนู และ theme     | รวมตารางและฟอร์มพื้นฐานที่หน้าอื่นเรียกใช้ · **Bon รองานนี้อยู่**                                                                                                                                                                        |
| 5    | **S1-13** [#30](https://github.com/Mendwells/mendwells/issues/30) หน้า login และ route guard | schema มีแล้วใน `schemas/auth.ts` เริ่มด้วย login ชั่วคราวได้ · Next.js 16 เปลี่ยนชื่อ `middleware.ts` เป็น `proxy.ts` ไฟล์จึงอยู่ที่ `apps/web/src/proxy.ts` · อย่าให้ guard ดัก `/api/*` และ `/track/*`                                        |

`services/media` ยังไม่ต้องทำ อยู่ใน Sprint 5

## จบ Sprint 1 แล้วทำอะไรต่อ

ดูช่องของตัวเองใน [Issue ของ Sprint 2–6](sprint-2-6-issues.md) เปิดบน GitHub ครบแล้ว (#31–#90) และดูทีละ sprint ได้ที่หน้า [Milestones](https://github.com/Mendwells/mendwells/milestones)
