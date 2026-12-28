// tables, enums, indexes for repair - docs/03-database.md
import { QuotationStatusSchema, TicketStatusSchema } from "@mendwell/contracts";
import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const ticketStatus = pgEnum("ticket_status", TicketStatusSchema.enum);
export const quotationStatus = pgEnum("quotation_status", QuotationStatusSchema.enum);
export const quotationKind = pgEnum("quotation_kind", ["INITIAL", "ADDITIONAL"]);
export const itemType = pgEnum("item_type", ["PART", "LABOR"]);
export const actorType = pgEnum("actor_type", ["STAFF", "CUSTOMER", "SYSTEM"]);

const id = () => uuid().primaryKey().defaultRandom();
const timestampz = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => timestampz("created_at").notNull().defaultNow();
const updatedAt = () =>
  timestampz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
// Money comes back as a string, so it never becomes a float - docs/adr/0006-money-handling.md
const money = (name: string) => numeric(name, { precision: 12, scale: 2 });

export const repairTickets = pgTable(
  "repair_tickets",
  {
    id: id(),
    ticketCode: text("ticket_code").notNull().unique(),
    publicToken: text("public_token").notNull().unique(),
    // Ids of other services have no foreign key - docs/adr/0010-database-per-service.md
    customerId: uuid("customer_id").notNull(),
    deviceId: uuid("device_id").notNull(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    deviceType: text("device_type").notNull(),
    deviceLabel: text("device_label").notNull(),
    deviceIdentifier: text("device_identifier").notNull(),
    createdBy: uuid("created_by").notNull(),
    technicianId: uuid("technician_id"),
    technicianName: text("technician_name"),
    status: ticketStatus().notNull().default("PENDING"),
    issueDescription: text("issue_description").notNull(),
    diagnosisNotes: text("diagnosis_notes"),
    finalCost: money("final_cost"),
    completedAt: timestampz("completed_at"),
    deliveredAt: timestampz("delivered_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    // nullsFirst() is what a plain ORDER BY created_at DESC means in Postgres
    index("repair_tickets_status_created_at_idx").on(t.status, t.createdAt.desc().nullsFirst()),
    index("repair_tickets_technician_id_status_idx").on(t.technicianId, t.status),
    index("repair_tickets_device_id_idx").on(t.deviceId),
    index("repair_tickets_customer_id_idx").on(t.customerId),
  ],
);

export const repairStatusLogs = pgTable(
  "repair_status_logs",
  {
    id: id(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => repairTickets.id),
    oldStatus: ticketStatus("old_status"),
    newStatus: ticketStatus("new_status").notNull(),
    actorType: actorType("actor_type").notNull(),
    changedBy: uuid("changed_by"),
    changedByName: text("changed_by_name"),
    remark: text(),
    createdAt: createdAt(),
  },
  (t) => [index("repair_status_logs_ticket_id_created_at_idx").on(t.ticketId, t.createdAt)],
);

export const quotations = pgTable(
  "quotations",
  {
    id: id(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => repairTickets.id),
    version: integer().notNull(),
    kind: quotationKind().notNull(),
    status: quotationStatus().notNull().default("DRAFT"),
    vatRate: numeric("vat_rate", { precision: 5, scale: 4 }).notNull(),
    subtotal: money("subtotal").notNull(),
    vatAmount: money("vat_amount").notNull(),
    total: money("total").notNull(),
    sentAt: timestampz("sent_at"),
    decidedAt: timestampz("decided_at"),
    approvingSince: timestampz("approving_since"),
    decisionNote: text("decision_note"),
    createdBy: uuid("created_by").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("quotations_ticket_id_version_unique").on(t.ticketId, t.version),
    // A ticket waits for at most one answer from the customer
    uniqueIndex("quotations_one_open_per_ticket_idx")
      .on(t.ticketId)
      .where(sql`${t.status} IN ('SENT', 'APPROVING')`),
    index("quotations_status_approving_since_idx").on(t.status, t.approvingSince),
  ],
);

export const quotationItems = pgTable(
  "quotation_items",
  {
    id: id(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotations.id, { onDelete: "cascade" }),
    itemType: itemType("item_type").notNull(),
    partId: uuid("part_id"),
    partSku: text("part_sku"),
    description: text().notNull(),
    quantity: numeric({ precision: 10, scale: 2 }).notNull(),
    unitPrice: money("unit_price").notNull(),
    lineTotal: money("line_total").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "quotation_items_part_id_check",
      sql`(${t.itemType} = 'PART') = (${t.partId} IS NOT NULL)`,
    ),
    check("quotation_items_quantity_check", sql`${t.quantity} > 0`),
    check("quotation_items_unit_price_check", sql`${t.unitPrice} >= 0`),
  ],
);

/** The last ticket number of each day in Bangkok - docs/03-database.md section 8 */
export const ticketCounters = pgTable("ticket_counters", {
  day: date().primaryKey(),
  lastNo: integer("last_no").notNull(),
});
