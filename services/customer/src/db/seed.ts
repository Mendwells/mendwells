// Demo data - docs/03-database.md section 13
import { db, pool } from "./index";
import { customers, devices } from "./schema";

const CUSTOMER_ID = "00000000-0000-4000-8000-000000000101";

// Fixed ids, so the seeds of other services can refer to the same devices
await db
  .insert(customers)
  .values({
    id: CUSTOMER_ID,
    name: "Demo Customer",
    phone: "081-000-0001",
    phoneNormalized: "0810000001",
  })
  .onConflictDoNothing();

await db
  .insert(devices)
  .values([
    {
      id: "00000000-0000-4000-8000-000000000201",
      customerId: CUSTOMER_ID,
      type: "VEHICLE",
      brandModel: "Honda Click 125i",
      identifierNo: "1กข 1234",
      identifierNormalized: "1กข1234",
    },
    {
      id: "00000000-0000-4000-8000-000000000202",
      customerId: CUSTOMER_ID,
      type: "COMPUTER",
      brandModel: "Demo Laptop 14",
      identifierNo: "SN-DEMO-0001",
      identifierNormalized: "sndemo0001",
    },
  ])
  .onConflictDoNothing();

await pool.end();
