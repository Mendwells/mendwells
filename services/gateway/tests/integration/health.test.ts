import { expect, it } from "vitest";
import { app } from "../../src/app";

it("GET /health reports that the service is up, without a database", async () => {
  const res = await app.request("/health");
  expect(await res.json()).toEqual({ status: "ok", service: "gateway" });
  expect(res.status).toBe(200);
});

it("replaces a request id that comes from outside", async () => {
  const res = await app.request("/health", { headers: { "X-Request-Id": "from-outside" } });
  expect(res.headers.get("X-Request-Id")).toBeTruthy();
  expect(res.headers.get("X-Request-Id")).not.toBe("from-outside");
});

it("answers 404 for an unknown path", async () => {
  expect((await app.request("/anything")).status).toBe(404);
});
