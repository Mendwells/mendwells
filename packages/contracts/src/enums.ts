// Enums shared across services. Values must match docs/03-database.md section 2.
// Only the enums that more than one service needs are defined here so far.
import { z } from "zod";

/** Roles of people who log in. Services add SYSTEM and PUBLIC themselves (service-kit InternalRole). */
export const UserRoleSchema = z.enum(["ADMIN", "STAFF", "TECHNICIAN"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const DeviceTypeSchema = z.enum(["VEHICLE", "COMPUTER", "PHONE", "OTHER"]);
export type DeviceType = z.infer<typeof DeviceTypeSchema>;

export const TicketStatusSchema = z.enum([
  "PENDING",
  "DIAGNOSING",
  "WAITING_APPROVAL",
  "IN_PROGRESS",
  "COMPLETED",
  "DELIVERED",
  "CANCELLED",
]);
export type TicketStatus = z.infer<typeof TicketStatusSchema>;

export const QuotationStatusSchema = z.enum([
  "DRAFT",
  "SENT",
  "APPROVING",
  "APPROVED",
  "REJECTED",
  "SUPERSEDED",
]);
export type QuotationStatus = z.infer<typeof QuotationStatusSchema>;

export const DeductionStatusSchema = z.enum(["DEDUCTED", "RELEASED"]);
export type DeductionStatus = z.infer<typeof DeductionStatusSchema>;
