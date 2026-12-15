export const SERVICE_NAMES = [
  "gateway",
  "identity",
  "customer",
  "repair",
  "inventory",
  "media",
] as const;
export type ServiceName = (typeof SERVICE_NAMES)[number];

/** docs/02-architecture.md section 6 */
export const INTERNAL_JWT_TTL_SECONDS = 60;

/** docs/04-api-design.md section 8 */
export const DEFAULT_UPSTREAM_TIMEOUT_MS = 3000;
export const MAX_UPSTREAM_RETRIES = 2;
