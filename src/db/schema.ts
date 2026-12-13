import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// After changing this file, run `npm run db:generate` and `npm run db:migrate`.

export const tableType = pgEnum("table_type", ["standard", "premium", "double"]);

export const requestedTableType = pgEnum("requested_table_type", [
  "standard",
  "premium",
  "double",
  "any",
]);

export const applicationStatus = pgEnum("application_status", [
  "in-review",
  "approved",
  "waitlist",
  "declined",
]);

export const notifyChannel = pgEnum("notify_channel", [
  "Email",
  "SMS",
  "WhatsApp",
]);

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const shows = pgTable(
  "shows",
  {
    slug: text("slug").primaryKey(),
    region: text("region").notNull(),
    name: text("name").notNull(),
    startDate: date("start_date").notNull(),
    /** Null for one-day shows. */
    endDate: date("end_date"),
    venue: text("venue").notNull(),
    // Prices in cents, including GST.
    standardPrice: integer("standard_price").notNull(),
    premiumPrice: integer("premium_price").notNull(),
    doublePrice: integer("double_price").notNull(),
    applicationsOpen: boolean("applications_open").notNull().default(false),
    note: text("note"),
  },
  (t) => [
    check("shows_dates_in_order", sql`${t.endDate} >= ${t.startDate}`),
    check(
      "shows_prices_not_negative",
      sql`least(${t.standardPrice}, ${t.premiumPrice}, ${t.doublePrice}) >= 0`,
    ),
  ],
);

/** Business details. Name, email and password stay in Clerk. */
export const vendors = pgTable("vendors", {
  /** The Clerk user id. */
  id: text("id").primaryKey(),
  businessName: text("business_name").notNull(),
  phone: text("phone").notNull(),
  state: text("state").notNull(),
  categories: text("categories").array().notNull(),
  /** Set by the Collexpo team, never by the vendor. */
  isReturning: boolean("is_returning").notNull().default(false),
  notificationsReadAt: timestamptz("notifications_read_at"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

export const applications = pgTable(
  "applications",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    vendorId: text("vendor_id")
      .notNull()
      .references(() => vendors.id),
    showSlug: text("show_slug")
      .notNull()
      .references(() => shows.slug),
    status: applicationStatus("status").notNull().default("in-review"),
    tableCount: integer("table_count").notNull(),
    tableType: requestedTableType("table_type").notNull(),
    categories: text("categories").array().notNull(),
    needsPower: boolean("needs_power").notNull(),
    nearVendor: text("near_vendor"),
    notes: text("notes"),
    notifyBy: notifyChannel("notify_by").notNull(),
    submittedAt: timestamptz("submitted_at").notNull().defaultNow(),
    /** When the status last changed. Also sets the waitlist order. */
    decidedAt: timestamptz("decided_at"),
  },
  (t) => [
    unique("applications_one_per_show").on(t.vendorId, t.showSlug),
    // Lets floor_tables require that a table's application is for its show.
    unique("applications_id_show").on(t.id, t.showSlug),
    index("applications_show_status").on(t.showSlug, t.status),
    check("applications_table_count", sql`${t.tableCount} between 1 and 4`),
    check(
      "applications_decided_at_matches_status",
      sql`(${t.status} = 'in-review') = (${t.decidedAt} is null)`,
    ),
  ],
);

/** Every table on a show's floor plan, and who has it. */
export const floorTables = pgTable(
  "floor_tables",
  {
    showSlug: text("show_slug")
      .notNull()
      .references(() => shows.slug),
    row: text("row").notNull(),
    number: integer("number").notNull(),
    type: tableType("type").notNull(),
    /** Which side of the centre aisle it's on. */
    leftOfAisle: boolean("left_of_aisle").notNull(),
    /** The application holding or booking this table. */
    applicationId: integer("application_id"),
    /** A hold is over once this passes, so nothing has to clean it up. */
    heldUntil: timestamptz("held_until"),
    /** Booked without an application means the organisers set it aside. */
    booked: boolean("booked").notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.showSlug, t.row, t.number] }),
    foreignKey({
      name: "floor_tables_application_same_show",
      columns: [t.applicationId, t.showSlug],
      foreignColumns: [applications.id, applications.showSlug],
    }),
    index("floor_tables_application").on(t.applicationId),
    check(
      "floor_tables_hold_has_application",
      sql`${t.heldUntil} is null or (${t.applicationId} is not null and not ${t.booked})`,
    ),
  ],
);
