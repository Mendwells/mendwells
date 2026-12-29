---

id: PLAN-009
title: web — route guard กันหน้าพนักงานด้วย proxy.ts
status: done # draft → approved (คนเปลี่ยน) → done (Executor เปลี่ยนหลังเสร็จ)
planner: Claude Code
executor: Claude Code (`/execute-plan 009`)
owner: SaBo4K
related: [FR-01, ADR-0002, "Issue #30 (S1-13)"]
---

# PLAN-009 · web: route guard ด้วย `proxy.ts`

## 1. เป้าหมาย

คนที่ยังไม่ login เปิดหน้าพนักงานแล้วถูกพาไป `/login` ส่วนหน้าของลูกค้า (`/track/...`) ยังเปิดได้ตามปกติ

## 2. บริบทและการตัดสินใจ

`proxy.ts` เหมือนยามหน้าประตู: ทำงานก่อนเปิดหน้าเว็บ และดูแค่ว่ามีบัตรผ่าน (cookie `mw_session`) หรือไม่ ([02 §8](../02-architecture.md))

| #   | เรื่อง                      | ตัดสินใจ                                                              | เหตุผล                                                                  |
| --- | ------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| D1  | หน้าที่ต้อง login             | ทุกหน้า ยกเว้นที่อยู่ในรายการเปิด                                           | เพิ่มหน้าใหม่แล้วถูกกันเอง ไม่ต้องกลัวลืม                                         |
| D2  | รายการเปิด                 | `/login`, `/track/*`, `/api/*`, `/_next/*`, `/icons/*`, `/icon.svg` | หน้า login กับลูกค้าต้องเข้าได้; API มี gateway ตรวจเอง; ที่เหลือคือไฟล์ของเว็บและรูป |
| D3  | ตรวจ cookie               | ดูแค่ว่ามีหรือไม่มี ไม่ตรวจว่ายังใช้ได้                                         | gateway ตรวจของจริงทุก request อยู่แล้ว และ web ไม่ควรถือ `JWT_SECRET`        |
| D4  | คนที่ login แล้วเปิด `/login` | ไม่พาไปหน้าอื่น                                                         | ถ้า cookie มีแต่ใช้ไม่ได้ จะเด้งวนระหว่าง `/login` กับหน้าพนักงานไม่จบ             |
| D5  | จำหน้าที่ตั้งใจเปิดไว้           | ยังไม่ทำ                                                              | ไม่อยู่ใน Acceptance ของ #30                                              |

**ทดลองแล้ว (29 ธันวาคม 2026):** โค้ดในข้อ 5 ในสำเนานอก repo ที่ commit `98c6732` กับ Next.js 16.5.3 — Biome (2 ไฟล์นี้), typecheck, build และ test ผ่าน (17 ข้อ: ใหม่ 10 เดิม 7) และเปิดด้วย `next start` แล้ว `/` กับ `/tickets` ไป `/login`, `/track/abc` ไม่ถูกพาไป login **ยังไม่ได้ลอง:** cookie จาก login จริง และ CI

## 3. ขอบเขต

**ทำ:** `apps/web/src/proxy.ts` และ test ของไฟล์นี้

**ไม่ทำ:** หน้า login, ปุ่ม logout, การพากลับหน้า login เมื่อ session หมดอายุ (ได้ 401) หรือบัญชีถูกปิด (ได้ 403) ทั้งหมดเป็นส่วนที่เหลือของ #30

## 4. ขั้นตอน (checklist)

ทำบน branch `feat/30-auth-api` และรันคำสั่งที่โฟลเดอร์นอกสุดของ repo

- [x] 1. สร้าง `apps/web/src/proxy.ts` ตามข้อ 5.1 โดยใส่คอมเมนต์ไทยสั้น ๆ ให้เจ้าของงานอ่านก่อน
- [x] 2. สร้าง `apps/web/src/proxy.test.ts` ตามข้อ 5.2
- [x] 3. รันเช็กตามข้อ 6
- [x] 4. เจ้าของงานอ่านโค้ดเข้าใจแล้ว เปลี่ยนคอมเมนต์เป็นอังกฤษตามข้อ 5.1 (กติกาของ repo)
- [x] 5. เขียนรายงานผลท้ายไฟล์นี้ แล้วเจ้าของงาน commit เอง

## 5. ไฟล์ที่จะสร้าง / แก้

| ไฟล์                          | สร้าง/แก้ | หมายเหตุ                                          |
| ---------------------------- | ------- | ------------------------------------------------ |
| `apps/web/src/proxy.ts`      | สร้าง    | ตัวกันหน้า                                          |
| `apps/web/src/proxy.test.ts` | สร้าง    | กันรายการเปิดผิด ซึ่งจะทำให้ลูกค้าเข้าไม่ได้หรือหน้าพนักงานหลุด |

### 5.1 `apps/web/src/proxy.ts`

```ts
import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "mw_session";

// Runs before every page that `matcher` covers.
export function proxy(request: NextRequest) {
  // Has a session cookie: let them in.
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  // No cookie: go to the login page.
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Guard every page except the API, customer pages, login and static files.
  matcher: ["/((?!api/|track/|login$|_next/|icons/|icon\\.svg$).*)"],
};
```

อ่านแบบง่าย: มีบัตรผ่าน → เข้าได้ / ไม่มี → ไปหน้า login / `matcher` = ยามเฝ้าทุกประตู ยกเว้นประตูที่เขียนไว้ใน `(?!...)`

### 5.2 `apps/web/src/proxy.test.ts`

```ts
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

const isGuarded = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });

describe("route guard", () => {
  it.each(["/", "/tickets", "/loginx", "/trackx"])("guards %s", (url) => {
    expect(isGuarded(url)).toBe(true);
  });

  it.each(["/login", "/track/abc", "/api/v1/auth/me", "/icons/roles/admin.svg"])(
    "leaves %s open",
    (url) => {
      expect(isGuarded(url)).toBe(false);
    },
  );

  it("sends visitors without a session cookie to /login", () => {
    const response = proxy(new NextRequest("http://localhost:3000/tickets"));
    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("lets visitors with a session cookie through", () => {
    const request = new NextRequest("http://localhost:3000/tickets", {
      headers: { cookie: "mw_session=x" },
    });
    expect(proxy(request).headers.get("location")).toBeNull();
  });
});
```

ชื่อ `unstable_doesMiddlewareMatch` แปลว่า Next.js อาจเปลี่ยนชื่อได้ตอนอัปเดต ถ้า test นี้แดงหลังอัปเดต Next ให้ดูชื่อฟังก์ชันก่อน

## 6. เกณฑ์ผ่าน (Acceptance)

- [x] `pnpm lint` ผ่าน
- [x] `pnpm --filter @mendwell/web typecheck`, `test` และ `build` ผ่าน
- [x] ไม่มี cookie: เปิด `/` แล้วไป `/login`; เปิด `/track/abc` ไม่ถูกพาไป `/login`
- [x] login จริงผ่าน API แล้วเปิด `/` ได้ ([11 §4](../11-onboarding.md))
- [x] `git diff` มีเฉพาะไฟล์ในข้อ 5 และไฟล์แผนนี้

## 7. ข้อห้าม

- ห้ามเขียน/แก้โค้ดใน `apps/*/src`, `packages/*/src`, tests (ตาม `CLAUDE.md`) — ยกเว้น: `apps/web/src/proxy.ts` และ `apps/web/src/proxy.test.ts`
- ห้าม commit, push, สลับ branch
- ห้ามเอา `JWT_SECRET` มาใช้ใน web

## 8. ความเสี่ยง / คำถามค้าง

- **ยังไม่มีหน้า `/login`** ถ้า merge แผนนี้ก่อน คนที่ไม่มี cookie จะเจอ 404 → เสนอให้ commit ไว้ใน branch นี้ก่อน แล้วเปิด PR พร้อมหน้า login
- `proxy.ts` ไม่ใช่ตัวป้องกันข้อมูล ใครปลอม cookie ก็เห็นโครงหน้าได้ แต่ขอข้อมูลไม่ได้เพราะ gateway ตรวจ session จริง
- เพิ่มไฟล์ใหม่ใน `public/` นอก `icons/` ที่หน้า login หรือลูกค้าต้องใช้ ต้องเพิ่มใน `matcher` ด้วย

---

## รายงานผล

ทำเมื่อ 29 ธันวาคม 2026 บน branch `feat/30-auth-api` (ต่อจาก `98c6732`) ไม่ได้ commit หรือ push

**ทำแล้ว**

- สร้าง `apps/web/src/proxy.ts` ตามข้อ 5.1 ตรงกับในแผนทุกบรรทัด
- สร้าง `apps/web/src/proxy.test.ts` ตามข้อ 5.2 ตรงกับในแผนทุกบรรทัด
- ขั้นที่ 4: เจ้าของงานสั่งให้ Executor เปลี่ยนคอมเมนต์ไทยเป็นอังกฤษแทน หลังเปลี่ยนรัน lint, typecheck และ test ซ้ำแล้วผ่าน

**ไฟล์ที่เปลี่ยน:** `apps/web/src/proxy.ts` (สร้าง), `apps/web/src/proxy.test.ts` (สร้าง), ไฟล์แผนนี้

**ผลการตรวจ**

| คำสั่ง / การลอง                                                | ผล                                          |
| ------------------------------------------------------------ | ------------------------------------------- |
| `pnpm lint`                                                  | ✅ ผ่าน (237 ไฟล์)                            |
| `pnpm --filter @mendwell/web typecheck`                      | ✅ ผ่าน                                      |
| `pnpm --filter @mendwell/web test`                           | ✅ 17 ข้อผ่าน (ใหม่ 10 เดิม 7)                  |
| `pnpm --filter @mendwell/web build`                          | ✅ ผ่าน และ Next แสดง `ƒ Proxy (Middleware)` |
| `pnpm dev` ไม่มี cookie: `/`, `/tickets`                       | 307 ไป `/login`                             |
| `pnpm dev` ไม่มี cookie: `/track/abc`, `/login`                | ไม่ถูกพาไปไหน (ได้ 404 เพราะยังไม่มีหน้าเหล่านี้)     |
| login จริง `admin@example.test` ผ่าน `:3000/api/v1/auth/login` | 200 ได้ cookie `mw_session`                  |
| มี cookie: `/`                                                | 200                                         |
| `git status`                                                 | มีเฉพาะ 2 ไฟล์ในข้อ 5 และไฟล์แผนนี้               |

**ยังไม่ได้ทำ**

- commit: เจ้าของงานทำเอง ยังไม่ควรเปิด PR จนกว่าจะมีหน้า `/login` (ข้อ 8)
- ยังไม่ได้รันใน CI
