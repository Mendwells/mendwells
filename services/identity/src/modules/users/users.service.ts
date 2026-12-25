// identity/users service - docs/04-api-design.md
import type {
  CreateUserBody,
  ListUsersQuery,
  ListUsersResponse,
  UpdateUserBody,
  User,
} from "@mendwell/contracts";
import { AppError } from "@mendwell/service-kit";
import { hash } from "@node-rs/argon2";
import { asc, eq } from "drizzle-orm";
import { db } from "../../db/index";
import { users } from "../../db/schema";

function toUser(row: typeof users.$inferSelect): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listUsers({ page, pageSize }: ListUsersQuery): Promise<ListUsersResponse> {
  const rows = await db
    .select()
    .from(users)
    .orderBy(asc(users.createdAt), asc(users.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  const total = await db.$count(users);

  return { data: rows.map(toUser), page, pageSize, total };
}

export async function createUser({ password, ...fields }: CreateUserBody): Promise<User> {
  const passwordHash = await hash(password);

  const [row] = await db
    .insert(users)
    .values({ ...fields, passwordHash })
    .onConflictDoNothing({ target: users.email })
    .returning();
  if (!row) throw new AppError("EMAIL_EXISTS", "Email is already in use / อีเมลถูกใช้ไปแล้ว");
  return toUser(row);
}

export async function updateUser(
  id: string,
  { password, ...fields }: UpdateUserBody,
): Promise<User> {
  const passwordHash = password === undefined ? undefined : await hash(password);

  const [row] = await db
    .update(users)
    .set({ ...fields, passwordHash })
    .where(eq(users.id, id))
    .returning();
  if (!row) throw new AppError("NOT_FOUND", "User not found / ไม่เจอผู้ใช้งาน");
  return toUser(row);
}
