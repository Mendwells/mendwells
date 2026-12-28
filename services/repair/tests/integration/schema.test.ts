// Rules that the database itself enforces - docs/03-database.md section 5
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db, pool } from "../../src/db/index";
import { quotationItems, quotations, repairTickets } from "../../src/db/schema";

beforeEach(() => db.execute(sql`TRUNCATE ${repairTickets} RESTART IDENTITY CASCADE`));
afterAll(() => pool.end());

async function makeTicket() {
  const [ticket] = await db
    .insert(repairTickets)
    .values({
      ticketCode: `MW-${randomUUID()}`,
      publicToken: randomUUID(),
      customerId: randomUUID(),
      deviceId: randomUUID(),
      customerName: "Test Customer",
      customerPhone: "0800000000",
      deviceType: "PHONE",
      deviceLabel: "Test Phone",
      deviceIdentifier: "SN-1",
      createdBy: randomUUID(),
      issueDescription: "Does not turn on",
    })
    .returning();
  if (!ticket) throw new Error("no ticket");
  return ticket;
}

async function makeQuotation(values: Partial<typeof quotations.$inferInsert> = {}) {
  const [quotation] = await db
    .insert(quotations)
    .values({
      ticketId: values.ticketId ?? (await makeTicket()).id,
      version: 1,
      kind: "INITIAL",
      vatRate: "0.07",
      subtotal: "100",
      vatAmount: "7",
      total: "107",
      createdBy: randomUUID(),
      ...values,
    })
    .returning();
  if (!quotation) throw new Error("no quotation");
  return quotation;
}

const makeItem = (values: Partial<typeof quotationItems.$inferInsert> & { quotationId: string }) =>
  db.insert(quotationItems).values({
    itemType: "LABOR",
    description: "Labor",
    quantity: "1.5",
    unitPrice: "100",
    lineTotal: "150",
    ...values,
  });

/** Drizzle wraps the Postgres error, which names the broken rule. */
const brokenRule = (constraint: string) => ({ cause: { constraint } });

it("starts a ticket as PENDING and a quotation as DRAFT, with money as text", async () => {
  expect(await makeTicket()).toMatchObject({ status: "PENDING", finalCost: null });
  expect(await makeQuotation()).toMatchObject({
    status: "DRAFT",
    vatRate: "0.0700",
    total: "107.00",
  });
});

describe("quotations", () => {
  it.each([
    ["SENT", "SENT"],
    ["SENT", "APPROVING"],
    ["APPROVING", "SENT"],
  ] as const)("refuses %s and %s on one ticket", async (first, second) => {
    const { ticketId } = await makeQuotation({ status: first });
    await expect(makeQuotation({ ticketId, version: 2, status: second })).rejects.toMatchObject(
      brokenRule("quotations_one_open_per_ticket_idx"),
    );
  });

  it("allows a new one after the last was answered, and one on another ticket", async () => {
    const { ticketId } = await makeQuotation({ status: "REJECTED" });
    await makeQuotation({ ticketId, version: 2, status: "APPROVED" });
    await makeQuotation({ ticketId, version: 3, status: "SENT" });
    await makeQuotation({ status: "SENT" });
    expect(await db.$count(quotations)).toBe(4);
  });

  it("refuses the same version twice", async () => {
    const { ticketId } = await makeQuotation();
    await expect(makeQuotation({ ticketId })).rejects.toMatchObject(
      brokenRule("quotations_ticket_id_version_unique"),
    );
  });
});

describe("quotation items", () => {
  it.each([
    ["a part without part_id", { itemType: "PART" }, "quotation_items_part_id_check"],
    ["labor with part_id", { partId: randomUUID() }, "quotation_items_part_id_check"],
    ["a quantity of 0", { quantity: "0" }, "quotation_items_quantity_check"],
    ["a negative price", { unitPrice: "-1" }, "quotation_items_unit_price_check"],
  ] as const)("refuses %s", async (_, values, constraint) => {
    const { id: quotationId } = await makeQuotation();
    await expect(makeItem({ quotationId, ...values })).rejects.toMatchObject(
      brokenRule(constraint),
    );
  });

  it("are deleted with their quotation", async () => {
    const { id: quotationId } = await makeQuotation();
    await makeItem({ quotationId });
    await makeItem({ quotationId, itemType: "PART", partId: randomUUID() });
    expect(await db.$count(quotationItems)).toBe(2);
    await db.delete(quotations).where(eq(quotations.id, quotationId));
    expect(await db.$count(quotationItems)).toBe(0);
  });
});
