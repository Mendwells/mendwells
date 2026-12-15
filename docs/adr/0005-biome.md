# ADR-0005 · ใช้ Biome แทน ESLint + Prettier

**สถานะ:** Accepted

## Context

ต้องมี lint + format ที่ตั้งค่าง่ายสำหรับทีม 3 คน และรันเร็วใน CI ทั้ง monorepo (`next lint` ไม่ใช่ทางหลักอีกต่อไปในเวอร์ชันใหม่ของ Next.js จึงไม่อยากผูกกับมัน)

## Decision

ใช้ **Biome** ตัวเดียวทั้ง repo (`biome.json` ที่ root): `pnpm lint` = `biome check .`, `pnpm format` = `biome check --write .`

## Consequences

- ✅ เครื่องมือเดียว ไฟล์ config เดียว เร็ว
- ✅ แก้ import order/format อัตโนมัติ
- ⚠️ กฎบางอย่างของปลั๊กอิน ESLint (เช่น rule เฉพาะ Next/React hooks) ครอบคลุมน้อยกว่า — ถ้าต้องการจริง ค่อยเพิ่ม ESLint เฉพาะ `apps/web`
- ⚠️ ติดตั้ง Biome extension ใน VS Code (`.vscode/extensions.json` แนะนำไว้)

## Alternatives

ESLint + Prettier (มาตรฐานเดิม ปลั๊กอินเยอะกว่า แต่ config และ dependency มากกว่า)
