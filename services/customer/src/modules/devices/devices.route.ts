// customer/devices route - docs/04-api-design.md
import { createRoute } from "@hono/zod-openapi";
import {
  ErrorEnvelopeSchema,
  GetDeviceParamsSchema,
  GetDeviceResponseSchema,
} from "@mendwell/contracts";
import { createRouter, requireIssuer, requireRole } from "@mendwell/service-kit";
import { getDeviceWithCustomer } from "./devices.service";

const getDeviceRoute = createRoute({
  method: "get",
  path: "/internal/devices/{id}",
  request: { params: GetDeviceParamsSchema },
  responses: {
    200: {
      description: "Device with its customer / อุปกรณ์พร้อมลูกค้า",
      content: { "application/json": { schema: GetDeviceResponseSchema } },
    },
    404: {
      description: "Device not found / ไม่พบอุปกรณ์",
      content: { "application/json": { schema: ErrorEnvelopeSchema } },
    },
  },
});

export const devicesRouter = createRouter();
devicesRouter.use("/internal/devices/*", requireIssuer("repair"), requireRole("SYSTEM"));

devicesRouter.openapi(getDeviceRoute, async (c) => {
  const { id } = c.req.valid("param");
  return c.json(await getDeviceWithCustomer(id), 200);
});
