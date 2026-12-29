// Tables of customer - docs/03-database.md section 4
import { DeviceTypeSchema } from "@mendwell/contracts";
import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const deviceType = pgEnum("device_type", DeviceTypeSchema.enum);

export const customers = pgTable("customers", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  /** As typed, for display. */
  phone: text().notNull(),
  /** Digits only, +66 becomes 0. */
  phoneNormalized: text("phone_normalized").notNull().unique(),
  lineId: text("line_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const devices = pgTable(
  "devices",
  {
    id: uuid().primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    type: deviceType().notNull(),
    brandModel: text("brand_model").notNull(),
    /** Licence plate or serial number as typed, for display. */
    identifierNo: text("identifier_no").notNull(),
    /** Lowercase without spaces and dashes. Not unique: a vehicle can change owner. */
    identifierNormalized: text("identifier_normalized").notNull(),
    notes: text(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("devices_identifier_normalized_idx").on(table.identifierNormalized),
    index("devices_customer_id_idx").on(table.customerId),
  ],
);
