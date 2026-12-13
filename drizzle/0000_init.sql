CREATE TYPE "public"."application_status" AS ENUM('in-review', 'approved', 'waitlist', 'declined');--> statement-breakpoint
CREATE TYPE "public"."notify_channel" AS ENUM('Email', 'SMS', 'WhatsApp');--> statement-breakpoint
CREATE TYPE "public"."requested_table_type" AS ENUM('standard', 'premium', 'double', 'any');--> statement-breakpoint
CREATE TYPE "public"."table_type" AS ENUM('standard', 'premium', 'double');--> statement-breakpoint
CREATE TABLE "applications" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "applications_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"vendor_id" text NOT NULL,
	"show_slug" text NOT NULL,
	"status" "application_status" DEFAULT 'in-review' NOT NULL,
	"table_count" integer NOT NULL,
	"table_type" "requested_table_type" NOT NULL,
	"categories" text[] NOT NULL,
	"needs_power" boolean NOT NULL,
	"near_vendor" text,
	"notes" text,
	"notify_by" "notify_channel" NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "applications_one_per_show" UNIQUE("vendor_id","show_slug"),
	CONSTRAINT "applications_id_show" UNIQUE("id","show_slug"),
	CONSTRAINT "applications_table_count" CHECK ("applications"."table_count" between 1 and 4),
	CONSTRAINT "applications_decided_at_matches_status" CHECK (("applications"."status" = 'in-review') = ("applications"."decided_at" is null))
);
--> statement-breakpoint
CREATE TABLE "floor_tables" (
	"show_slug" text NOT NULL,
	"row" text NOT NULL,
	"number" integer NOT NULL,
	"type" "table_type" NOT NULL,
	"left_of_aisle" boolean NOT NULL,
	"application_id" integer,
	"held_until" timestamp with time zone,
	"booked" boolean DEFAULT false NOT NULL,
	CONSTRAINT "floor_tables_show_slug_row_number_pk" PRIMARY KEY("show_slug","row","number"),
	CONSTRAINT "floor_tables_hold_has_application" CHECK ("floor_tables"."held_until" is null or ("floor_tables"."application_id" is not null and not "floor_tables"."booked"))
);
--> statement-breakpoint
CREATE TABLE "shows" (
	"slug" text PRIMARY KEY NOT NULL,
	"region" text NOT NULL,
	"name" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"venue" text NOT NULL,
	"standard_price" integer NOT NULL,
	"premium_price" integer NOT NULL,
	"double_price" integer NOT NULL,
	"applications_open" boolean DEFAULT false NOT NULL,
	"note" text,
	CONSTRAINT "shows_dates_in_order" CHECK ("shows"."end_date" >= "shows"."start_date"),
	CONSTRAINT "shows_prices_not_negative" CHECK (least("shows"."standard_price", "shows"."premium_price", "shows"."double_price") >= 0)
);
--> statement-breakpoint
CREATE TABLE "vendors" (
	"id" text PRIMARY KEY NOT NULL,
	"business_name" text NOT NULL,
	"phone" text NOT NULL,
	"state" text NOT NULL,
	"categories" text[] NOT NULL,
	"is_returning" boolean DEFAULT false NOT NULL,
	"notifications_read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_vendor_id_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_show_slug_shows_slug_fk" FOREIGN KEY ("show_slug") REFERENCES "public"."shows"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "floor_tables" ADD CONSTRAINT "floor_tables_show_slug_shows_slug_fk" FOREIGN KEY ("show_slug") REFERENCES "public"."shows"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "floor_tables" ADD CONSTRAINT "floor_tables_application_same_show" FOREIGN KEY ("application_id","show_slug") REFERENCES "public"."applications"("id","show_slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applications_show_status" ON "applications" USING btree ("show_slug","status");--> statement-breakpoint
CREATE INDEX "floor_tables_application" ON "floor_tables" USING btree ("application_id");