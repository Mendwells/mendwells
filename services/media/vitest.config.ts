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
      S3_ENDPOINT: "http://storage.test",
      S3_REGION: "test-region",
      S3_BUCKET: "test-bucket",
      S3_ACCESS_KEY: "test-access-key",
      S3_SECRET_KEY: "test-secret-key",
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        "postgres://mendwell:mendwell@localhost:5432/mendwell_media_test",
    },
    include: ["tests/**/*.test.ts", "src/**/*.test.ts"],
    // Integration tests share one Postgres database, so run files one at a time
    fileParallelism: false,
  },
});
