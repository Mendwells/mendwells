// identity/users route - docs/04-api-design.md
import { createRoute } from "@hono/zod-openapi";
import {
  CreateUserBodySchema,
  CreateUserResponseSchema,
  ErrorEnvelopeSchema,
  ListUsersQuerySchema,
  ListUsersResponseSchema,
  UpdateUserBodySchema,
  UpdateUserParamsSchema,
  UpdateUserResponseSchema,
} from "@mendwell/contracts";
import { createRouter, requireRole } from "@mendwell/service-kit";
import { createUser, listUsers, updateUser } from "./users.service";

const listUsersRoute = createRoute({
  method: "get",
  path: "/users",
  request: { query: ListUsersQuerySchema },
  responses: {
    200: {
      description: "Users / ผู้ใช้งาน",
      content: { "application/json": { schema: ListUsersResponseSchema } },
    },
  },
});

const createUserRoute = createRoute({
  method: "post",
  path: "/users",
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: CreateUserBodySchema } },
    },
  },
  responses: {
    201: {
      description: "Created user / สร้างผู้ใช้งานสำเร็จ",
      content: { "application/json": { schema: CreateUserResponseSchema } },
    },
    409: {
      description: "Email is already in use / อีเมลถูกใช้งานไปแล้ว",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

const updateUserRoute = createRoute({
  method: "patch",
  path: "/users/{id}",
  request: {
    params: UpdateUserParamsSchema,
    body: {
      required: true,
      content: { "application/json": { schema: UpdateUserBodySchema } },
    },
  },
  responses: {
    200: {
      description: "Updated user / อัพเดตข้อมูลเรียบร้อย",
      content: { "application/json": { schema: UpdateUserResponseSchema } },
    },
    404: {
      description: "User not found / ไม่พบผู้ใช้",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

export const usersRouter = createRouter();
usersRouter.use("/users/*", requireRole("ADMIN"));

usersRouter.openapi(listUsersRoute, async (c) => {
  return c.json(await listUsers(c.req.valid("query")), 200);
});

usersRouter.openapi(createUserRoute, async (c) => {
  return c.json(await createUser(c.req.valid("json")), 201);
});

usersRouter.openapi(updateUserRoute, async (c) => {
  const { id } = c.req.valid("param");
  return c.json(await updateUser(id, c.req.valid("json")), 200);
});
