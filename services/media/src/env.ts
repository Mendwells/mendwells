// Validated once at boot: a missing or wrong variable stops the process (.env.example lists them)
import { baseEnvSchema, databaseUrlSchema, parseEnv } from "@mendwell/service-kit";
import { z } from "zod";

export const envSchema = baseEnvSchema.extend({
  DATABASE_URL: databaseUrlSchema,
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
});
export type Env = z.infer<typeof envSchema>;

export const env = parseEnv(envSchema);
