import { afterAll, expect, it } from "vitest";
import { app } from "../../src/app";
import { pool } from "../../src/db/index";

afterAll(() => pool.end());

it("GET /health reports that the service and its database are up", async () => {
  const res = await app.request("/health");
  expect(await res.json()).toEqual({ status: "ok", service: "inventory", db: "up" });
  expect(res.status).toBe(200);
  expect(res.headers.get("X-Request-Id")).toBeTruthy();
});

it("every other path requires an internal token", async () => {
  expect((await app.request("/anything")).status).toBe(401);
});
