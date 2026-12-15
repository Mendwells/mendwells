## อะไรเปลี่ยน / ทำไม

<!-- 1–3 ประโยค -->

Closes #

## ประเภท

- [ ] feat · [ ] fix · [ ] docs · [ ] refactor · [ ] test · [ ] chore/ci

## วิธีทดสอบ

<!-- คำสั่ง/ขั้นตอนที่ผู้รีวิวทำตามได้ + ภาพหน้าจอ/GIF ถ้าเป็น UI -->

## Service ที่แตะ

<!-- เช่น repair, inventory, contracts — PR ที่แตะหลาย service ให้ระบุเหตุผล -->

## Checklist (Definition of Done — docs/05)

- [ ] `pnpm lint` · `pnpm typecheck` · `pnpm test` ผ่านในเครื่อง
- [ ] มี test สำหรับ logic ที่เพิ่ม/แก้ (docs/07)
- [ ] ถ้าเปลี่ยน contract: แก้ฝั่งผู้เรียกครบแล้ว และไม่ breaking โดยไม่ประกาศทีม
- [ ] อัปเดต Zod schema / OpenAPI / `docs/` ที่เกี่ยวข้องแล้ว
- [ ] อัปเดต `.env.example` ถ้ามี config ใหม่
- [ ] ไม่มี secret / ข้อมูลลูกค้าจริงใน diff
- [ ] ชื่อ PR เป็น Conventional Commits (`feat(scope): ...`)
