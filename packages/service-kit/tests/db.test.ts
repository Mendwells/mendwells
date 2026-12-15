import { expect, it, vi } from "vitest";
import { createDb } from "../src/index";

// Nothing listens on port 1.
const UNREACHABLE = "postgres://u:secret-password@127.0.0.1:1/x";

it("does not connect when it is created", async () => {
  const { pool } = createDb(UNREACHABLE);
  expect(pool.totalCount).toBe(0);
  await pool.end();
});

it("checkDb rejects quickly when the database is unreachable", async () => {
  const { pool, checkDb } = createDb(UNREACHABLE);
  const startedAt = Date.now();
  await expect(checkDb()).rejects.toThrow();
  expect(Date.now() - startedAt).toBeLessThan(3000);
  await pool.end();
});

it("survives an error on an idle connection and logs only its code", async () => {
  const stderr = vi.spyOn(console, "error").mockImplementation(() => {});
  const { pool } = createDb(UNREACHABLE);
  const error = Object.assign(new Error("secret-detail"), { code: "57P01" });
  // EventEmitter throws here when nobody listens to "error".
  expect(() => pool.emit("error", error, undefined as never)).not.toThrow();
  expect(stderr.mock.calls).toEqual([['{"level":"error","msg":"pg pool error","code":"57P01"}']]);
  stderr.mockRestore();
  await pool.end();
});
