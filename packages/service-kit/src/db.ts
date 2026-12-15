// Postgres pool + Drizzle instance. Nothing connects until the first query.
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const CONNECTION_TIMEOUT_MS = 2000;

export function createDb<S extends Record<string, unknown> = Record<string, never>>(
  url: string,
  options: { schema?: S; max?: number } = {},
): { db: NodePgDatabase<S>; pool: Pool; checkDb: () => Promise<void> } {
  const pool = new Pool({
    connectionString: url,
    max: options.max ?? 10,
    connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
  });

  // Without a listener, Postgres going away while a connection is idle would kill the process.
  pool.on("error", (err: Error & { code?: string }) => {
    console.error(
      JSON.stringify({ level: "error", msg: "pg pool error", code: err.code ?? err.name }),
    );
  });

  return {
    db: drizzle<S>(pool, { schema: options.schema }),
    pool,
    checkDb: async () => {
      await pool.query("select 1");
    },
  };
}
