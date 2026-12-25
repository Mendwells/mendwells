// demo data - docs/03-database.md (Seed data)
import { hash } from "@node-rs/argon2";
import { db, pool } from "./index";
import { users } from "./schema";

const DEV_PASSWORD = "mendwell-dev";

const passwordHash = await hash(DEV_PASSWORD);

// Fixs ids, so the seeds of other services can refer to the same users
await db
  .insert(users)
  .values([
    {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Dev Admin",
      email: "admin@example.test",
      passwordHash,
      role: "ADMIN",
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      name: "Dev Staff",
      email: "staff@example.test",
      passwordHash,
      role: "STAFF",
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      name: "Dev Technician",
      email: "tech@example.test",
      passwordHash,
      role: "TECHNICIAN",
    },
  ])
  .onConflictDoNothing();

await pool.end();
