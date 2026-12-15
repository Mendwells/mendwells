import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { expect, it, vi } from "vitest";
import { createApp, startServer } from "../src/index";
import { createShutdown } from "../src/server";

it("answers requests and runs onShutdown once after closing", async () => {
  const stdout = vi.spyOn(console, "log").mockImplementation(() => {});
  const server = startServer(createApp({ service: "gateway" }), { service: "gateway", port: 0 });
  await once(server, "listening");
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/health`;
  expect((await fetch(url)).status).toBe(200);

  const onShutdown = vi.fn(async () => {
    expect(server.listening).toBe(false);
  });
  const shutdown = createShutdown(server, onShutdown);
  await Promise.all([shutdown(), shutdown()]);
  expect(onShutdown).toHaveBeenCalledTimes(1);
  await expect(fetch(url)).rejects.toThrow();
  stdout.mockRestore();
});
