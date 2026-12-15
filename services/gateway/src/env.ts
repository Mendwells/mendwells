// Validated once at boot: a missing or wrong variable stops the process (.env.example lists them)
import { baseEnvSchema, parseEnv } from "@mendwell/service-kit";
import { z } from "zod";

export const envSchema = baseEnvSchema.extend({
  JWT_SECRET: z.string().min(16),
  IDENTITY_SERVICE_URL: z.url(),
  CUSTOMER_SERVICE_URL: z.url(),
  REPAIR_SERVICE_URL: z.url(),
  INVENTORY_SERVICE_URL: z.url(),
  MEDIA_SERVICE_URL: z.url(),
});
export type Env = z.infer<typeof envSchema>;

export const env = parseEnv(envSchema);
