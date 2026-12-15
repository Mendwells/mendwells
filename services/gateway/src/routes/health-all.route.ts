// GET /health/all: status of every service - docs/02-architecture.md section 9
import {
  type AppEnv,
  createRouter,
  type HealthResponse,
  HealthResponseSchema,
  REQUEST_ID_HEADER,
} from "@mendwell/service-kit";
import type { Context } from "hono";
import type { Env } from "../env";
import { upstreamUrls } from "./proxy.route";

// Longer than the 2 s a service spends checking its database. Otherwise a database that hangs
// would be reported as a service that is down.
const TIMEOUT_MS = 3000;

type ServiceHealth = Pick<HealthResponse, "db"> & { status: HealthResponse["status"] | "down" };

export function createHealthAllRouter(options: { env: Env; fetch: typeof fetch }) {
  async function check(baseUrl: string, c: Context<AppEnv>): Promise<ServiceHealth> {
    try {
      const response = await options.fetch(`${baseUrl.replace(/\/+$/, "")}/health`, {
        headers: { [REQUEST_ID_HEADER]: c.var.requestId },
        redirect: "error",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // A 503 has the same body and tells what is wrong, so the status code is not checked.
      const { status, db } = HealthResponseSchema.parse(await response.json());
      return { status, db };
    } catch {
      return { status: "down" };
    }
  }

  const router = createRouter();
  router.get("/health/all", async (c) => {
    const services = Object.fromEntries(
      await Promise.all(
        Object.entries(upstreamUrls(options.env)).map(
          async ([service, url]) => [service, await check(url, c)] as const,
        ),
      ),
    );
    const ok = Object.values(services).every(({ status }) => status === "ok");
    return c.json({ status: ok ? "ok" : "degraded", services }, ok ? 200 : 503);
  });
  return router;
}
