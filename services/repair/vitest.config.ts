import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Fake values: src/env.ts is validated on import. They replace whatever the shell has,
    // so tests never reach a development database (docs/07-testing-strategy.md section 3).
    env: {
      NODE_ENV: "test",
      PORT: "3000",
      INTERNAL_JWT_SECRET: "test-internal-secret-0123456789",
      CUSTOMER_SERVICE_URL: "http://customer.test",
      INVENTORY_SERVICE_URL: "http://inventory.test",
      WEB_URL: "http://web.test",
      VAT_RATE: "0.07",
      APPROVAL_RECONCILE_INTERVAL_SECONDS: "30",
      APPROVAL_STUCK_AFTER_SECONDS: "60",
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        "postgres://mendwell:mendwell@localhost:5432/mendwell_repair_test",
    },
    include: ["tests/**/*.test.ts", "src/**/*.test.ts"],
    // Integration tests share one Postgres database, so run files one at a time
    fileParallelism: false,
  },
});
