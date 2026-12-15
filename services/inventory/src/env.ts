// Validated once at boot: a missing or wrong variable stops the process (.env.example lists them)
import { baseEnvSchema, databaseUrlSchema, parseEnv } from "@mendwell/service-kit";
import type { z } from "zod";

export const envSchema = baseEnvSchema.extend({
  DATABASE_URL: databaseUrlSchema,
});
export type Env = z.infer<typeof envSchema>;

export const env = parseEnv(envSchema);
