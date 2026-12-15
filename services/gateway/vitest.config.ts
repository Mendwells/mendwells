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
      JWT_SECRET: "test-session-secret-0123456789",
      IDENTITY_SERVICE_URL: "http://identity.test",
      CUSTOMER_SERVICE_URL: "http://customer.test",
      REPAIR_SERVICE_URL: "http://repair.test",
      INVENTORY_SERVICE_URL: "http://inventory.test",
      MEDIA_SERVICE_URL: "http://media.test",
    },
    include: ["tests/**/*.test.ts", "src/**/*.test.ts"],
    // Integration tests share one Postgres database, so run files one at a time
    fileParallelism: false,
  },
});
