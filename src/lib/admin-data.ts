import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { applications, shows, vendors } from "@/db/schema";
import type { ApplicationStatus } from "@/types";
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
