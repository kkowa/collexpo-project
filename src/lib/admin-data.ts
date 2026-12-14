import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { applications, shows, vendors } from "@/db/schema";
import type { AdminNotification, ApplicationStatus } from "@/types";
import { formatDate, toIsoDate } from "./format";
import { requireAdmin } from "./auth";

// Reads across all vendors, so each one checks for an admin itself.

const PAGE_SIZE = 50;

interface ReviewFilter {
  status: ApplicationStatus;
  showSlug?: string;
  /** Starts at 1. */
  page: number;
}

function inShow(showSlug?: string) {
  return showSlug ? eq(applications.showSlug, showSlug) : undefined;
}

export async function getStatusCounts(showSlug?: string) {
  await requireAdmin();
  const rows = await db
    .select({ status: applications.status, total: count() })
    .from(applications)
    .where(inShow(showSlug))
    .groupBy(applications.status);
  const counts: Record<ApplicationStatus, number> = {
    "in-review": 0,
    waitlist: 0,
    approved: 0,
    declined: 0,
  };
  for (const { status, total } of rows) counts[status] = total;
  return counts;
}

/** Whoever has waited longest comes first. Past decisions are newest first. */
function reviewOrder(status: ApplicationStatus) {
  switch (status) {
    case "in-review":
      return [asc(applications.submittedAt), asc(applications.id)];
    case "waitlist":
      return [asc(applications.decidedAt), asc(applications.id)];
    default:
      return [desc(applications.decidedAt), desc(applications.id)];
  }
}

export async function getApplicationsToReview(filter: ReviewFilter) {
  await requireAdmin();
  const rows = await db
    .select({ application: applications, vendor: vendors, showName: shows.name })
    .from(applications)
    .innerJoin(vendors, eq(vendors.id, applications.vendorId))
    .innerJoin(shows, eq(shows.slug, applications.showSlug))
    .where(and(eq(applications.status, filter.status), inShow(filter.showSlug)))
    .orderBy(...reviewOrder(filter.status))
    // One extra row shows whether there's another page.
    .limit(PAGE_SIZE + 1)
    .offset((filter.page - 1) * PAGE_SIZE);
  const page = rows.slice(0, PAGE_SIZE);

  const contacts = await getContacts(page.map(({ vendor }) => vendor.id));
  return {
    items: page.map((row) => ({ ...row, contact: contacts.get(row.vendor.id) })),
    hasNextPage: rows.length > PAGE_SIZE,
  };
}

export type ApplicationToReview = Awaited<
  ReturnType<typeof getApplicationsToReview>
>["items"][number];

/** Names and emails are kept in Clerk. Deleted accounts are missing. */
async function getContacts(vendorIds: string[]) {
  const userId = [...new Set(vendorIds)];
  if (userId.length === 0) return new Map<string, never>();
  const clerk = await clerkClient();
  const { data } = await clerk.users.getUserList({
    userId,
    limit: userId.length,
  });
  return new Map(
    data.map((user) => [
      user.id,
      { name: user.fullName, email: user.primaryEmailAddress?.emailAddress },
    ]),
  );
}

const ACCOUNTS_PAGE_SIZE = 50;

interface AccountFilter {
  /** Matches names, emails, phone numbers and user ids. */
  search?: string;
  /** Starts at 1. */
  page: number;
}

/**
 * Everyone with an account, newest first. Accounts live in Clerk; anyone who
 * has filled in their business details also has a vendor profile here.
 */
export async function getAccounts(filter: AccountFilter) {
  await requireAdmin();
  const clerk = await clerkClient();
  const { data: users, totalCount } = await clerk.users.getUserList({
    query: filter.search || undefined,
    orderBy: "-created_at",
    limit: ACCOUNTS_PAGE_SIZE,
    offset: (filter.page - 1) * ACCOUNTS_PAGE_SIZE,
  });

  const ids = users.map((user) => user.id);
  const [profiles, applied] =
    ids.length === 0
      ? [[], []]
      : await Promise.all([
          db.select().from(vendors).where(inArray(vendors.id, ids)),
          db
            .select({ vendorId: applications.vendorId, total: count() })
            .from(applications)
            .where(inArray(applications.vendorId, ids))
            .groupBy(applications.vendorId),
        ]);
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  const appliedById = new Map(applied.map((row) => [row.vendorId, row.total]));

  return {
    items: users.map((user) => ({
      id: user.id,
      name: user.fullName,
      email: user.primaryEmailAddress?.emailAddress,
      isAdmin: user.publicMetadata.role === "admin",
      createdAt: new Date(user.createdAt),
      lastSignInAt: user.lastSignInAt ? new Date(user.lastSignInAt) : null,
      vendor: profileById.get(user.id),
      applicationCount: appliedById.get(user.id) ?? 0,
    })),
    totalCount,
    hasNextPage: filter.page * ACCOUNTS_PAGE_SIZE < totalCount,
  };
}

export type Account = Awaited<ReturnType<typeof getAccounts>>["items"][number];

const NOTIFICATION_LIMIT = 20;

/**
 * The newest applications and accounts. Each admin's "read up to" time is kept
 * in their Clerk private metadata, which only our server can read or change.
 */
export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const admin = await requireAdmin();
  const stored = admin.privateMetadata.notificationsReadAt;
  const readAt = typeof stored === "string" ? new Date(stored) : null;
  const isRead = (at: Date) => readAt !== null && at <= readAt;

  const clerk = await clerkClient();
  const [recentApplications, { data: recentUsers }] = await Promise.all([
    db
      .select({
        id: applications.id,
        status: applications.status,
        showSlug: applications.showSlug,
        submittedAt: applications.submittedAt,
        businessName: vendors.businessName,
        region: shows.region,
      })
      .from(applications)
      .innerJoin(vendors, eq(vendors.id, applications.vendorId))
      .innerJoin(shows, eq(shows.slug, applications.showSlug))
      .orderBy(desc(applications.submittedAt), desc(applications.id))
      .limit(NOTIFICATION_LIMIT),
    clerk.users.getUserList({
      orderBy: "-created_at",
      limit: NOTIFICATION_LIMIT,
    }),
  ]);

  const items = [
    ...recentApplications.map((row) => ({
      at: row.submittedAt,
      id: `application-${row.id}`,
      kind: "new-application" as const,
      title: `New application: ${row.region}`,
      body: `${row.businessName} applied for a table.`,
      href: `/admin?status=${row.status}&show=${row.showSlug}`,
    })),
    ...recentUsers
      .filter((user) => user.id !== admin.id)
      .map((user) => {
        const email = user.primaryEmailAddress?.emailAddress;
        return {
          at: new Date(user.createdAt),
          id: `account-${user.id}`,
          kind: "new-account" as const,
          title: "New account",
          body: `${user.fullName ?? email ?? "Someone"} signed up.`,
          href: `/admin/accounts?q=${encodeURIComponent(email ?? user.id)}`,
        };
      }),
  ];

  return items
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, NOTIFICATION_LIMIT)
    .map(({ at, ...item }) => ({
      ...item,
      meta: formatDate(toIsoDate(at)),
      read: isRead(at),
    }));
}

/** How many applications each show has, by show slug. */
export async function getApplicationCountsByShow() {
  await requireAdmin();
  const rows = await db
    .select({ showSlug: applications.showSlug, total: count() })
    .from(applications)
    .groupBy(applications.showSlug);
  return new Map(rows.map(({ showSlug, total }) => [showSlug, total]));
}
