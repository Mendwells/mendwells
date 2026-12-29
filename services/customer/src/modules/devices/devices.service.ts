// customer/devices service - docs/04-api-design.md
import type { GetDeviceResponse } from "@mendwell/contracts";
import { AppError } from "@mendwell/service-kit";
import { eq } from "drizzle-orm";
import { db } from "../../db/index";
import { customers, devices } from "../../db/schema";

/** The device and its owner, as repair snapshots them onto a new ticket. */
export async function getDeviceWithCustomer(id: string): Promise<GetDeviceResponse> {
  const [row] = await db
    .select({
      id: devices.id,
      type: devices.type,
      brandModel: devices.brandModel,
      identifierNo: devices.identifierNo,
      customer: { id: customers.id, name: customers.name, phone: customers.phone },
    })
    .from(devices)
    .innerJoin(customers, eq(devices.customerId, customers.id))
    .where(eq(devices.id, id));
  if (!row) throw new AppError("NOT_FOUND", "Device not found / ไม่พบอุปกรณ์");
  return row;
}
