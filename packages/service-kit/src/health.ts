// GET /health of every service - docs/02-architecture.md section 9
import { z } from "zod";
import type { ServiceName } from "./constants";

/** `db` is absent for services without a database (gateway). */
export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  service: z.string(),
  db: z.enum(["up", "down"]).optional(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

async function isUp(checkDb: () => Promise<void>, timeoutMs: number): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs);
  });
  try {
    return await Promise.race([checkDb().then(() => true), timeout]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function getHealth(options: {
  service: ServiceName;
  checkDb?: () => Promise<void>;
  timeoutMs: number;
}): Promise<{ status: 200 | 503; body: HealthResponse }> {
  const { service, checkDb, timeoutMs } = options;
  if (!checkDb) return { status: 200, body: { status: "ok", service } };
  return (await isUp(checkDb, timeoutMs))
    ? { status: 200, body: { status: "ok", service, db: "up" } }
    : { status: 503, body: { status: "error", service, db: "down" } };
}
