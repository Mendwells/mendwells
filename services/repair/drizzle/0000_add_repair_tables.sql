CREATE TYPE "public"."actor_type" AS ENUM('STAFF', 'CUSTOMER', 'SYSTEM');--> statement-breakpoint
CREATE TYPE "public"."item_type" AS ENUM('PART', 'LABOR');--> statement-breakpoint
CREATE TYPE "public"."quotation_kind" AS ENUM('INITIAL', 'ADDITIONAL');--> statement-breakpoint
CREATE TYPE "public"."quotation_status" AS ENUM('DRAFT', 'SENT', 'APPROVING', 'APPROVED', 'REJECTED', 'SUPERSEDED');--> statement-breakpoint
CREATE TYPE "public"."ticket_status" AS ENUM('PENDING', 'DIAGNOSING', 'WAITING_APPROVAL', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "quotation_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quotation_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"part_id" uuid,
	"part_sku" text,
	"description" text NOT NULL,
	"quantity" numeric(10, 2) NOT NULL,
	"unit_price" numeric(12, 2) NOT NULL,
	"line_total" numeric(12, 2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotation_items_part_id_check" CHECK (("quotation_items"."item_type" = 'PART') = ("quotation_items"."part_id" IS NOT NULL)),
	CONSTRAINT "quotation_items_quantity_check" CHECK ("quotation_items"."quantity" > 0),
	CONSTRAINT "quotation_items_unit_price_check" CHECK ("quotation_items"."unit_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "quotations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"kind" "quotation_kind" NOT NULL,
	"status" "quotation_status" DEFAULT 'DRAFT' NOT NULL,
	"vat_rate" numeric(5, 4) NOT NULL,
	"subtotal" numeric(12, 2) NOT NULL,
	"vat_amount" numeric(12, 2) NOT NULL,
	"total" numeric(12, 2) NOT NULL,
	"sent_at" timestamp with time zone,
	"decided_at" timestamp with time zone,
	"approving_since" timestamp with time zone,
	"decision_note" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotations_ticket_id_version_unique" UNIQUE("ticket_id","version")
);
--> statement-breakpoint
CREATE TABLE "repair_status_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"old_status" "ticket_status",
	"new_status" "ticket_status" NOT NULL,
	"actor_type" "actor_type" NOT NULL,
	"changed_by" uuid,
	"changed_by_name" text,
	"remark" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "repair_tickets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_code" text NOT NULL,
	"public_token" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"device_id" uuid NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"device_type" text NOT NULL,
	"device_label" text NOT NULL,
	"device_identifier" text NOT NULL,
	"created_by" uuid NOT NULL,
	"technician_id" uuid,
	"technician_name" text,
	"status" "ticket_status" DEFAULT 'PENDING' NOT NULL,
	"issue_description" text NOT NULL,
	"diagnosis_notes" text,
	"final_cost" numeric(12, 2),
	"completed_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "repair_tickets_ticket_code_unique" UNIQUE("ticket_code"),
	CONSTRAINT "repair_tickets_public_token_unique" UNIQUE("public_token")
);
--> statement-breakpoint
CREATE TABLE "ticket_counters" (
	"day" date PRIMARY KEY NOT NULL,
	"last_no" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "quotation_items" ADD CONSTRAINT "quotation_items_quotation_id_quotations_id_fk" FOREIGN KEY ("quotation_id") REFERENCES "public"."quotations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_ticket_id_repair_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."repair_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_status_logs" ADD CONSTRAINT "repair_status_logs_ticket_id_repair_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."repair_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "quotations_one_open_per_ticket_idx" ON "quotations" USING btree ("ticket_id") WHERE "quotations"."status" IN ('SENT', 'APPROVING');--> statement-breakpoint
CREATE INDEX "quotations_status_approving_since_idx" ON "quotations" USING btree ("status","approving_since");--> statement-breakpoint
CREATE INDEX "repair_status_logs_ticket_id_created_at_idx" ON "repair_status_logs" USING btree ("ticket_id","created_at");--> statement-breakpoint
CREATE INDEX "repair_tickets_status_created_at_idx" ON "repair_tickets" USING btree ("status","created_at" DESC NULLS FIRST);--> statement-breakpoint
CREATE INDEX "repair_tickets_technician_id_status_idx" ON "repair_tickets" USING btree ("technician_id","status");--> statement-breakpoint
CREATE INDEX "repair_tickets_device_id_idx" ON "repair_tickets" USING btree ("device_id");--> statement-breakpoint
CREATE INDEX "repair_tickets_customer_id_idx" ON "repair_tickets" USING btree ("customer_id");