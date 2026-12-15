// Validate process.env once at boot and stop the process when something is wrong.
import { type ZodType, z } from "zod";

/** Variables every service has. There is no default for NODE_ENV on purpose. */
export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().int().min(1).max(65535),
  INTERNAL_JWT_SECRET: z.string().min(16),
});

export const databaseUrlSchema = z.string().regex(/^postgres(ql)?:\/\//);

type ParseEnvOptions = {
  source?: Record<string, string | undefined>;
  exit?: (code: number) => never;
};

/** Prints only the names of bad variables: values and Zod messages could reveal a secret. */
export function parseEnv<T extends ZodType>(schema: T, options: ParseEnvOptions = {}): z.output<T> {
  const { source = process.env, exit = process.exit } = options;
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const names = new Set(result.error.issues.map((issue) => String(issue.path[0] ?? "(schema)")));
  const problems = [...names].map(
    (name) => `${name} (${source[name] === undefined ? "missing" : "invalid"})`,
  );
  console.error(`Invalid environment: ${problems.join(", ")}`);
  return exit(1);
}
