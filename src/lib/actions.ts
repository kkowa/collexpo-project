"use server";

import { and, asc, eq, or, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import {
  applications,
  floorTables,
  notifyChannel,
  requestedTableType,
  shows,
  vendors,
} from "@/db/schema";
import { requireSignIn } from "./auth";
import { CATEGORIES, MAX_TABLES, STATES } from "./options";
import { getReturnPath } from "./return-path";

// Anyone can call these directly, so each one checks who is signed in and
// validates everything it's given. They return an error to show, or redirect.

type ActionError = { error: string };

const HOLD_MINUTES = 10;

const categories = z
  .array(z.enum(CATEGORIES))
  .min(1, "Choose at least one category.")
  .transform((values) => [...new Set(values)]);

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} can be up to ${max} characters.`)
    .transform((value) => value || null);

const profileSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, "Enter your business name.")
    .max(100, "Business name can be up to 100 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/, "Enter a valid phone number."),
  state: z.enum(STATES, "Choose your state."),
  categories,
});

export async function saveProfile(
  returnTo: string,
  form: FormData,
): Promise<ActionError> {
  const userId = await requireSignIn();
  const parsed = profileSchema.safeParse({
    ...Object.fromEntries(form),
    categories: form.getAll("categories"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await db
    .insert(vendors)
    .values({ id: userId, ...parsed.data })
    .onConflictDoUpdate({ target: vendors.id, set: parsed.data });

  revalidatePath("/", "layout");
  redirect(getReturnPath(returnTo));
}

const applicationSchema = z.object({
  tableCount: z.coerce.number().int().min(1).max(MAX_TABLES),
  tableType: z.enum(requestedTableType.enumValues),
  categories,
  needsPower: z.enum(["yes", "no"]).transform((value) => value === "yes"),
  nearVendor: optionalText(100, "The vendor name"),
  notes: optionalText(1000, "Your note"),
  notifyBy: z.enum(notifyChannel.enumValues),
  terms: z.literal("on", "Agree to the vendor terms to apply."),
});

export async function submitApplication(
  showSlug: string,
  form: FormData,
): Promise<ActionError> {
  const userId = await requireSignIn();
  const parsed = applicationSchema.safeParse({
    ...Object.fromEntries(form),
    categories: form.getAll("categories"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const [[show], [vendor]] = await Promise.all([
    db
      .select({ open: shows.applicationsOpen })
      .from(shows)
      .where(eq(shows.slug, String(showSlug))),
    db.select({ id: vendors.id }).from(vendors).where(eq(vendors.id, userId)),
  ]);
  if (!show?.open) return { error: "Applications for this show are closed." };
  if (!vendor) return { error: "Fill in your vendor profile first." };

  const { tableCount, tableType, needsPower, nearVendor, notes, notifyBy } =
    parsed.data;
  // Sending it twice keeps the first one.
  await db
    .insert(applications)
    .values({
      vendorId: userId,
      showSlug,
      tableCount,
      tableType,
      categories: parsed.data.categories,
      needsPower,
      nearVendor,
      notes,
      notifyBy,
    })
    .onConflictDoNothing();

  revalidatePath("/", "layout");
  redirect(`/shows/${showSlug}/status`);
}

const holdSchema = z.object({
  showSlug: z.string(),
  ids: z
    .array(z.string().regex(/^[A-Z]\d{1,3}$/))
    .min(1)
    .max(MAX_TABLES)
    .transform((ids) => [...new Set(ids)]),
});

/** Holds these tables while the vendor pays, replacing any earlier hold. */
export async function holdTables(
  showSlug: string,
  ids: string[],
): Promise<void> {
  const userId = await requireSignIn();
  const request = holdSchema.parse({ showSlug, ids });

  const held = await db.transaction(async (tx) => {
    // Locked so that two tabs can't hold more than the approved number.
    const [application] = await tx
      .select({
        id: applications.id,
        status: applications.status,
        tableCount: applications.tableCount,
      })
      .from(applications)
      .where(
        and(
          eq(applications.vendorId, userId),
          eq(applications.showSlug, request.showSlug),
        ),
      )
      .for("update");
    if (
      application?.status !== "approved" ||
      request.ids.length > application.tableCount
    ) {
      return false;
    }

    const isRequested = or(
      ...request.ids.map((id) =>
        and(
          eq(floorTables.row, id[0]),
          eq(floorTables.number, Number(id.slice(1))),
        ),
      ),
    );
    const isMine = eq(floorTables.applicationId, application.id);

    // Locks the requested tables and any earlier hold together, always in the
    // same order, so vendors choosing at once wait instead of deadlocking.
    const tables = await tx
      .select({
        id: sql<string>`${floorTables.row} || ${floorTables.number}`,
        free: sql<boolean>`not ${floorTables.booked} and (
          ${floorTables.applicationId} is not distinct from ${application.id}
          or coalesce(${floorTables.heldUntil} <= now(), true)
        )`,
      })
      .from(floorTables)
      .where(
        and(
          eq(floorTables.showSlug, request.showSlug),
          or(isRequested, isMine),
        ),
      )
      .orderBy(asc(floorTables.row), asc(floorTables.number))
      .for("update");
    const free = new Set(tables.filter((t) => t.free).map((t) => t.id));
    if (!request.ids.every((id) => free.has(id))) return false;

    await tx
      .update(floorTables)
      .set({ applicationId: null, heldUntil: null })
      .where(and(isMine, eq(floorTables.booked, false)));

    // Safe to skip re-checking availability here only because these rows were
    // FOR UPDATE-locked and validated against free above, in this transaction.

    await tx
      .update(floorTables)
      .set({
        applicationId: application.id,
        heldUntil: sql`now() + make_interval(mins => ${HOLD_MINUTES})`,
      })
      .where(and(eq(floorTables.showSlug, request.showSlug), isRequested));
    return true;
  });

  revalidatePath("/", "layout");
  // If that failed, the floor plan explains which table was taken.
  redirect(
    held
      ? `/shows/${request.showSlug}/payment`
      : `/shows/${request.showSlug}/tables?tables=${request.ids.join(",")}`,
  );
}

export async function markNotificationsRead(): Promise<void> {
  const userId = await requireSignIn();
  await db
    .update(vendors)
    .set({ notificationsReadAt: sql`now()` })
    .where(eq(vendors.id, userId));
  refresh();
}
