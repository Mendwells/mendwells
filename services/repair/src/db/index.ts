// Drizzle connection pool - docs/03-database.md
import { createDb } from "@mendwell/service-kit";
import { env } from "../env";
import * as schema from "./schema";

export const { db, pool, checkDb } = createDb(env.DATABASE_URL, { schema });
