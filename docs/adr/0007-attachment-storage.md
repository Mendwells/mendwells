# ADR-0007 · เก็บรูปถ่ายใน S3-compatible storage (service `media`)

**สถานะ:** Accepted (ใช้ใน Sprint 5)

## Context

ต้องแนบรูปจุดเสียหาย แต่ container ของ PaaS ส่วนใหญ่ไม่มีดิสก์ถาวร การเก็บไฟล์บนดิสก์ของ service จะหายเมื่อ redeploy

## Decision

- **service `media` (SaBo4K) เป็นเจ้าของการอัปโหลด/การออก URL ทั้งหมด** — service อื่นไม่แตะ S3 ตรง
- เก็บไฟล์ใน **S3-compatible** (MinIO ตอน dev ผ่าน `docker compose --profile storage`; production ใช้ R2/S3)
- DB เก็บเฉพาะ `storage_key` ไม่เก็บ URL
- จำกัดชนิด `image/jpeg|png|webp` และขนาด ≤ 5 MB ตรวจที่ media (ดู magic bytes ไม่เชื่อนามสกุล)
- ลูกค้าดูรูปผ่าน presigned URL อายุสั้น ออกโดย media และ gateway ประกอบเข้ากับ `/public/tickets/:token` เฉพาะรูปที่ `visible_to_customer = true`

## Consequences

- ✅ ไม่ผูกกับดิสก์เครื่อง, ย้ายผู้ให้บริการได้
- ✅ ตัดทิ้งได้ทั้งก้อนถ้าเวลาไม่พอ (portal ยังทำงานโดยไม่มีรูป)
- ⚠️ เพิ่ม dependency (AWS SDK หรือ client เล็กกว่า) และ config `S3_*`

## Alternatives

เก็บ bytea ใน Postgres (ง่ายแต่ DB บวม/backup ช้า) หรือดิสก์ท้องถิ่น (หายเมื่อ redeploy)
