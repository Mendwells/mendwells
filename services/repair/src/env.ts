// Validated once at boot: a missing or wrong variable stops the process (.env.example lists them)
import { baseEnvSchema, databaseUrlSchema, parseEnv } from "@mendwell/service-kit";
import { z } from "zod";

export const envSchema = baseEnvSchema.extend({
  DATABASE_URL: databaseUrlSchema,
  CUSTOMER_SERVICE_URL: z.url(),
  INVENTORY_SERVICE_URL: z.url(),
  WEB_URL: z.url(),
  VAT_RATE: z.coerce.number().min(0).max(1),
  APPROVAL_RECONCILE_INTERVAL_SECONDS: z.coerce.number().int().positive(),
  APPROVAL_STUCK_AFTER_SECONDS: z.coerce.number().int().positive(),
});
export type Env = z.infer<typeof envSchema>;

export const env = parseEnv(envSchema);
