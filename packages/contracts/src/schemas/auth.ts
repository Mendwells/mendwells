// Contract of identity: /auth/* and /users - docs/04-api-design.md section 3.
// The session is the httpOnly cookie `mw_session` (Max-Age 8 hours, docs/04 section 1). It is
// a header set by identity through the gateway, so no token ever appears in these bodies.
import { z } from "zod";
import { UserRoleSchema } from "../enums";

// --- Building blocks ---

const IdSchema = z.uuid();

/** ISO-8601 timestamp in UTC, e.g. "2026-01-31T08:00:00Z". Other offsets are rejected. */
const UtcDateTimeSchema = z.iso.datetime();

/** Parses to lowercase, which is how the database stores it. */
const EmailSchema = z.email().toLowerCase();

const UserNameSchema = z.string().trim().min(1);

/** Rule for a password that is being set. Login must not use it, see LoginBodySchema. */
const NewPasswordSchema = z.string().min(8).max(128);

/** The person who is logged in. Never add a password field to this or to UserSchema. */
export const AuthUserSchema = z.object({
  id: IdSchema,
  name: z.string(),
  email: z.email(),
  role: UserRoleSchema,
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

/** A user as ADMIN sees it on /users. */
export const UserSchema = AuthUserSchema.extend({
  isActive: z.boolean(),
  createdAt: UtcDateTimeSchema,
  updatedAt: UtcDateTimeSchema,
});
export type User = z.infer<typeof UserSchema>;

// --- POST /auth/login ---

/**
 * The password only has to be present. A length rule here would answer 400 instead of 401 for
 * some wrong passwords. Wrong email, wrong password and inactive user all get the same 401.
 */
export const LoginBodySchema = z.object({
  email: EmailSchema,
  password: z.string().min(1),
});
export type LoginBody = z.infer<typeof LoginBodySchema>;

export const LoginResponseSchema = AuthUserSchema;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

// --- POST /auth/logout ---
// No request body, and the answer is 204 without a body, so there is no schema.

// --- GET /auth/me ---

export const GetMeResponseSchema = AuthUserSchema;
export type GetMeResponse = z.infer<typeof GetMeResponseSchema>;

// --- GET /users?page=&pageSize= ---

export const ListUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListUsersQuery = z.infer<typeof ListUsersQuerySchema>;

export const ListUsersResponseSchema = z.object({
  data: z.array(UserSchema),
  page: z.int().positive(),
  pageSize: z.int().positive(),
  total: z.int().nonnegative(),
});
export type ListUsersResponse = z.infer<typeof ListUsersResponseSchema>;

// --- POST /users ---

/** Answers 201, or 409 EMAIL_EXISTS when the email is taken. */
export const CreateUserBodySchema = z.object({
  name: UserNameSchema,
  email: EmailSchema,
  password: NewPasswordSchema,
  role: UserRoleSchema,
});
export type CreateUserBody = z.infer<typeof CreateUserBodySchema>;

export const CreateUserResponseSchema = UserSchema;
export type CreateUserResponse = z.infer<typeof CreateUserResponseSchema>;

// --- PATCH /users/:id ---

export const UpdateUserParamsSchema = z.object({ id: IdSchema });
export type UpdateUserParams = z.infer<typeof UpdateUserParamsSchema>;

/** Only the given fields change. `password` resets it. The email cannot be changed. */
export const UpdateUserBodySchema = z
  .object({
    name: UserNameSchema,
    role: UserRoleSchema,
    isActive: z.boolean(),
    password: NewPasswordSchema,
  })
  .partial()
  .refine(
    (body) => Object.values(body).some((value) => value !== undefined),
    "Expected at least one field to change",
  );
export type UpdateUserBody = z.infer<typeof UpdateUserBodySchema>;

export const UpdateUserResponseSchema = UserSchema;
export type UpdateUserResponse = z.infer<typeof UpdateUserResponseSchema>;
