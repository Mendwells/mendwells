# Architecture Decision Records (ADR)

บันทึก "ตัดสินใจอะไร เพราะอะไร" ของการเลือกทางเทคนิคสำคัญ — เพิ่มไฟล์ใหม่เมื่อมีการตัดสินใจใหม่ อย่าแก้ย้อนหลัง (ถ้าเปลี่ยนใจ ให้เขียน ADR ใหม่แล้วตั้งของเก่าเป็น `Superseded`)

| ADR                                      | เรื่อง                                               | สถานะ              |
| ---------------------------------------- | -------------------------------------------------- | ------------------ |
| [0001](0001-monorepo-pnpm.md)            | Monorepo ด้วย pnpm workspaces (ของหลาย service)     | Accepted (แก้ไข)    |
| [0002](0002-api-contract.md)             | Contract ระหว่าง service และ Web (Zod ใน contracts) | Accepted (มี spike) |
| [0003](0003-quotation-versioning.md)     | ใบเสนอราคาเป็น entity ที่มีเวอร์ชัน                      | Accepted           |
| [0004](0004-stock-deduction.md)          | ตัดสต็อกด้วย Saga + idempotent API + ledger           | Accepted (เขียนใหม่) |
| [0005](0005-biome.md)                    | ใช้ Biome แทน ESLint + Prettier                     | Accepted           |
| [0006](0006-money-handling.md)           | การจัดการเงิน                                        | Accepted           |
| [0007](0007-attachment-storage.md)       | เก็บรูปถ่ายใน S3-compatible storage                   | Accepted           |
| [0008](0008-public-access-token.md)      | ลูกค้าเข้าหน้า public ด้วย token สุ่ม                     | Accepted           |
| [0009](0009-microservices-boundaries.md) | Microservices ใน repo เดียว และเส้นแบ่งขอบเขต         | Accepted           |
| [0010](0010-database-per-service.md)     | Database per service                               | Accepted           |

เทมเพลต: **Context** (ปัญหา) → **Decision** (เลือกอะไร) → **Consequences** (ได้/เสีย) → **Alternatives** (ทางที่ไม่เลือก)
