import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, asc, eq, sql } from "drizzle-orm";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/db";
import { applications, floorTables, shows, vendors } from "@/db/schema";
import type {
  Application,
  FloorRow,
  Show,
  VendorNotification,
  VendorProfile,
} from "@/types";
import { formatDate, toIsoDate } from "./format";

// Every read the pages make. Anything that belongs to a vendor is looked up by
// the signed-in user's id here, so a page can't ask for someone else's.

function toShow(row: typeof shows.$inferSelect): Show {
  return {
    slug: row.slug,
    region: row.region,
    name: row.name,
    startDate: row.startDate,
    endDate: row.endDate ?? undefined,
    venue: row.venue,
    prices: {
      standard: row.standardPrice,
      premium: row.premiumPrice,
      double: row.doublePrice,
    },
    applicationsOpen: row.applicationsOpen,
    note: row.note ?? undefined,
  };
}

export async function getShows() {
  // Read on each visit, not during the build, which may have no database.
  await connection();
  const rows = await db.select().from(shows).orderBy(asc(shows.startDate));
  return rows.map(toShow);
}

export async function getShow(slug: string) {
  const [row] = await db.select().from(shows).where(eq(shows.slug, slug));
  return row && toShow(row);
}

/** Null until the vendor has filled in their business details. */
export async function getVendorProfile(): Promise<VendorProfile | null> {
  const { userId } = await auth();
  if (!userId) return null;
  const [[vendor], user] = await Promise.all([
    db.select().from(vendors).where(eq(vendors.id, userId)),
    currentUser(),
  ]);
  if (!vendor) return null;

  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  return {
    businessName: vendor.businessName,
    contactName: user?.fullName ?? email,
    phone: vendor.phone,
    email,
    state: vendor.state,
    categories: vendor.categories,
    isReturning: vendor.isReturning,
  };
}

// First on the waitlist is whoever was added to it first.
const waitlistPosition = sql<number>`(
  select count(*)::int from applications ahead
  where ahead.show_slug = applications.show_slug
    and ahead.status = 'waitlist'
    and (ahead.decided_at, ahead.id) <= (applications.decided_at, applications.id)
)`;

// Cached per request: the header and the page both need these.
const getApplicationRows = cache(async () => {
  const { userId } = await auth();
  if (!userId) return [];
  return db
    .select({
      application: applications,
      show: { name: shows.name, region: shows.region },
      notificationsReadAt: vendors.notificationsReadAt,
      waitlistPosition,
    })
    .from(applications)
    .innerJoin(shows, eq(shows.slug, applications.showSlug))
    .innerJoin(vendors, eq(vendors.id, applications.vendorId))
    .where(eq(applications.vendorId, userId))
    .orderBy(asc(shows.startDate));
});

export async function getApplications(): Promise<Application[]> {
  const rows = await getApplicationRows();
  return rows.map(({ application, waitlistPosition }) => ({
    showSlug: application.showSlug,
    status: application.status,
    tableCount: application.tableCount,
    tableType: application.tableType,
    categories: application.categories,
    notifyBy: application.notifyBy,
    submittedOn: toIsoDate(application.submittedAt),
    decidedOn: application.decidedAt
      ? toIsoDate(application.decidedAt)
      : undefined,
    waitlistPosition:
      application.status === "waitlist" ? waitlistPosition : undefined,
  }));
}

export async function getApplication(showSlug: string) {
  const all = await getApplications();
  return all.find((application) => application.showSlug === showSlug);
}

/**
 * Worked out from the vendor's applications, so they always match: one for
 * sending it, and one for its latest decision.
 */
export async function getNotifications(): Promise<VendorNotification[]> {
  const rows = await getApplicationRows();
  return rows
    .flatMap(({ application, show, notificationsReadAt }) => {
      const build = (
        kind: VendorNotification["kind"],
        at: Date,
        title: string,
        body: string,
      ) => ({
        at,
        notification: {
          id: `${application.showSlug}-${kind}`,
          kind,
          title,
          body,
          meta: formatDate(toIsoDate(at)),
          href: `/shows/${application.showSlug}/status`,
          read: notificationsReadAt !== null && at <= notificationsReadAt,
        },
      });

      const items = [
        build(
          "received",
          application.submittedAt,
          `Application received: ${show.region}`,
          "We'll let you know once it's reviewed.",
        ),
      ];
      if (application.status !== "in-review" && application.decidedAt) {
        const [title, body] = {
          approved: [
            `You're in: ${show.name}`,
            "Pick your tables and pay to lock in your spot.",
          ],
          waitlist: [
            `You're on the waitlist: ${show.name}`,
            "We'll tell you the moment a table opens up.",
          ],
          declined: [
            `${show.name} decision`,
            "We couldn't fit you in this time. Your profile stays saved.",
          ],
        }[application.status];
        items.push(build(application.status, application.decidedAt, title, body));
      }
      return items;
    })
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .map(({ notification }) => notification);
}

/** Tables this vendor is holding don't count as taken. */
export async function getFloorPlan(showSlug: string): Promise<FloorRow[]> {
  const { userId } = await auth();
  const tables = await db
    .select({
      row: floorTables.row,
      number: floorTables.number,
      type: floorTables.type,
      leftOfAisle: floorTables.leftOfAisle,
      taken: sql<boolean>`${floorTables.booked} or (
        coalesce(${floorTables.heldUntil} > now(), false)
        and ${applications.vendorId} is distinct from ${userId}
      )`,
    })
    .from(floorTables)
    .leftJoin(applications, eq(applications.id, floorTables.applicationId))
    .where(eq(floorTables.showSlug, showSlug))
    .orderBy(asc(floorTables.row), asc(floorTables.number));

  const rows = new Map<string, FloorRow>();
  for (const { row: label, number, type, leftOfAisle, taken } of tables) {
    const row = rows.get(label) ?? { label, left: [], right: [] };
    rows.set(label, row);
    row[leftOfAisle ? "left" : "right"].push({
      id: `${label}${number}`,
      type,
      taken,
    });
  }
  return [...rows.values()];
}

/** The tables this vendor is holding while they pay, or null. */
export async function getHold(showSlug: string) {
  const { userId } = await auth();
  if (!userId) return null;
  const rows = await db
    .select({
      row: floorTables.row,
      number: floorTables.number,
      type: floorTables.type,
      secondsLeft: sql<number>`ceil(extract(epoch from ${floorTables.heldUntil} - now()))::int`,
    })
    .from(floorTables)
    .innerJoin(applications, eq(applications.id, floorTables.applicationId))
    .where(
      and(
        eq(floorTables.showSlug, showSlug),
        eq(applications.vendorId, userId),
        sql`${floorTables.heldUntil} > now()`,
      ),
    )
    .orderBy(asc(floorTables.row), asc(floorTables.number));
  if (rows.length === 0) return null;

  return {
    // Assumes all held tables share one expiry, which holdTables guarantees.
    secondsLeft: rows[0].secondsLeft,
    tables: rows.map(({ row, number, type }) => ({
      id: `${row}${number}`,
      type,
      taken: false,
    })),
  };
}
