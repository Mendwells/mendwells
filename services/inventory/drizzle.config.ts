import { defineConfig } from "drizzle-kit";

// Load services/inventory/.env when present (CI passes DATABASE_URL via the environment instead)
try {
  process.loadEnvFile(".env");
} catch {
  // no .env file - rely on the real environment
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
