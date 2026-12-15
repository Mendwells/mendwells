import { describe, expect, it, vi } from "vitest";
import { createGatewayApp } from "../../src/app";
import { env } from "../../src/env";

const SERVICES = ["identity", "customer", "repair", "inventory", "media"];
const up = (service: string) => Response.json({ status: "ok", service, db: "up" });

/** `broken` replaces the answer of some services; the others are healthy. */
async function healthAll(broken: Record<string, () => Response | Promise<Response>> = {}) {
  const urls: string[] = [];
  const app = createGatewayApp({
    env,
    log: () => {},
    fetch: async (input) => {
      const url = new URL(String(input));
      urls.push(url.href);
      const service = url.hostname.replace(".test", "");
      return broken[service]?.() ?? up(service);
    },
  });
  const res = await app.request("/api/v1/health/all");
  const body = (await res.json()) as { status: string; services: unknown };
  return { status: res.status, body, urls };
}

const allOk = Object.fromEntries(SERVICES.map((service) => [service, { status: "ok", db: "up" }]));

describe("GET /api/v1/health/all", () => {
  it("is 200 when every service is healthy, without a session", async () => {
    const { status, body, urls } = await healthAll();
    expect(status).toBe(200);
    expect(body).toEqual({ status: "ok", services: allOk });
    expect(urls.sort()).toEqual(SERVICES.map((service) => `http://${service}.test/health`).sort());
  });

  it("tells a broken database from a service that is down", async () => {
    const { status, body } = await healthAll({
      customer: () =>
        Response.json({ status: "error", service: "customer", db: "down" }, { status: 503 }),
      inventory: () => {
        throw new TypeError("connect ECONNREFUSED");
      },
    });
    expect(status).toBe(503);
    expect(body).toEqual({
      status: "degraded",
      services: {
        ...allOk,
        customer: { status: "error", db: "down" },
        inventory: { status: "down" },
      },
    });
  });

  it.each([
    ["HTML", () => new Response("<html>")],
    ["another shape", () => Response.json({ hello: 1 })],
  ])("reports a service that answers %s as down", async (_name, reply) => {
    const { status, body } = await healthAll({ media: reply });
    expect(status).toBe(503);
    expect(body.services).toEqual({ ...allOk, media: { status: "down" } });
  });

  it("gives a service 3 seconds", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const { body } = await healthAll({
      repair: async () => {
        throw new DOMException("timed out", "TimeoutError");
      },
    });
    expect(timeout.mock.calls).toEqual(SERVICES.map(() => [3000]));
    timeout.mockRestore();
    expect(body.services).toEqual({ ...allOk, repair: { status: "down" } });
  });
});

it("GET /api/v1/health reports the gateway itself", async () => {
  const app = createGatewayApp({ env, log: () => {} });
  const res = await app.request("/api/v1/health");
  expect(await res.json()).toEqual({ status: "ok", service: "gateway" });
});
