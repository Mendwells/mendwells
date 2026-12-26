// identity/auth service - docs/04-api-design.md
import type { AuthUser, LoginBody } from "@mendwell/contracts";
import { AppError } from "@mendwell/service-kit";
import { hash, verify } from "@node-rs/argon2";
import { eq } from "drizzle-orm";
import { sign } from "hono/jwt";
import { db } from "../../db/index";
import { users } from "../../db/schema";
import { env } from "../../env";

const SECONDS_PER_UNIT = { s: 1, m: 60, h: 3600, d: 86_400 };

function toSeconds(duration: string): number {
  const unit = duration.slice(-1) as keyof typeof SECONDS_PER_UNIT;
  return Number(duration.slice(0, -1)) * SECONDS_PER_UNIT[unit];
}

export const SESSION_SECONDS = toSeconds(env.JWT_EXPIRES_IN);

// Verified when the email is unknown, so that answer takes as long as a wrong password.
const dummyHash = hash("not-a-real-password");

function toAuthUser(row: typeof users.$inferSelect): AuthUser {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export async function login({ email, password }: LoginBody) {
  const [row] = await db.select().from(users).where(eq(users.email, email));
  const passwordMatches = await verify(row?.passwordHash ?? (await dummyHash), password);

  if (!row || !passwordMatches || !row.isActive) {
    throw new AppError("UNAUTHENTICATED", "Wrong email or password / อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }

  const iat = Math.floor(Date.now() / 1000);
  const claims = { sub: row.id, role: row.role, iat, exp: iat + SESSION_SECONDS };
  return { user: toAuthUser(row), token: await sign(claims, env.JWT_SECRET, "HS256") };
}

export async function getMe(id: string): Promise<AuthUser> {
  const [row] = await db.select().from(users).where(eq(users.id, id));

  // Not 401: the gateway would turn that into 502 - docs/04-api-design.md section 3
  if (!row?.isActive) {
    throw new AppError("FORBIDDEN", "Account is deactivated / บัญชีนี้ถูกปิดใช้งาน");
  }
  return toAuthUser(row);
}
