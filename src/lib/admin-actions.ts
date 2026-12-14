"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { layoutTables } from "@/db/floor-layout";
import {
  applications,
  applicationStatus,
  floorTables,
  shows,
} from "@/db/schema";
import type { ApplicationStatus } from "@/types";
import { requireAdmin } from "./auth";

const decisionSchema = z.object({
  id: z.number().int().positive(),
  from: z.enum(applicationStatus.enumValues),
  to: z.enum(["approved", "waitlist", "declined"]),
});

export type Decision = z.infer<typeof decisionSchema>["to"];

/**
 * Records a decision, which the vendor sees straight away. `from` is the status
 * the admin was looking at, so two admins can't overrule each other unknowingly.
 */
export async function decideApplication(
  id: number,
  from: ApplicationStatus,
  to: Decision,
): Promise<{ error: string } | undefined> {
  await requireAdmin();
  const decision = decisionSchema.parse({ id, from, to });
  if (decision.from === decision.to) return;

  const error = await db.transaction(async (tx) => {
    // Locked first, as in holdTables, so a hold can't slip in meanwhile.
    const [application] = await tx
      .select({ status: applications.status })
      .from(applications)
      .where(eq(applications.id, decision.id))
      .for("update");
    if (application?.status !== decision.from) {
      return "Someone else has already changed this application. Refresh to see the latest.";
    }

    if (decision.from === "approved") {
      const isTheirs = eq(floorTables.applicationId, decision.id);
      const booked = await tx
        .select({ number: floorTables.number })
        .from(floorTables)
        .where(and(isTheirs, eq(floorTables.booked, true)))
        .limit(1);
      if (booked.length > 0) {
        // TODO: this only fires once payments set floor_tables.booked = true.
        // Revisit when the payment flow is connected
        return "This vendor has booked tables, so their approval can't be changed here.";
      }
      await tx
        .update(floorTables)
        .set({ applicationId: null, heldUntil: null })
        .where(isTheirs);
    }

    await tx
      .update(applications)
      .set({ status: decision.to, decidedAt: sql`now()` })
      .where(eq(applications.id, decision.id));
  });

  if (error) return { error };
  refresh();
}

/** Marks this admin's notifications read, up to now. */
export async function markAdminNotificationsRead(): Promise<void> {
  const admin = await requireAdmin();
  const clerk = await clerkClient();
  await clerk.users.updateUserMetadata(admin.id, {
    privateMetadata: { notificationsReadAt: new Date().toISOString() },
  });
  refresh();
}

const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label.toLowerCase()}.`)
    .max(max, `${label} can be up to ${max} characters.`);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

/** Typed in dollars, stored in cents. */
const price = (label: string) =>
  z
    .string()
    .trim()
    // Checked first, as an empty box would otherwise coerce to 0.
    .min(1, `Enter the ${label} price.`)
    .pipe(
      z.coerce
        .number<string>(`Enter the ${label} price as a number.`)
        .min(0, `The ${label} price can't be negative.`)
        .max(100_000, `The ${label} price is too high.`),
    )
    .transform((dollars) => Math.round(dollars * 100));

const showSchema = z
  .object({
    name: requiredText(100, "The show name"),
    region: requiredText(40, "The region"),
    startDate: isoDate,
    endDate: isoDate.or(z.literal("")).transform((value) => value || null),
    venue: requiredText(150, "The venue"),
    standardPrice: price("standard"),
    premiumPrice: price("premium"),
    doublePrice: price("double"),
    applicationsOpen: z
      .literal("on")
      .optional()
      .transform((value) => value === "on"),
    note: z
      .string()
      .trim()
      .max(200, "The note can be up to 200 characters.")
      .transform((value) => value || null),
  })
  .refine(({ startDate, endDate }) => !endDate || endDate >= startDate, {
    message: "The last day can't be before the first.",
  })
  // A one-day show has no end date.
  .transform((show) => ({
    ...show,
    endDate: show.endDate === show.startDate ? null : show.endDate,
  }));

const slugSchema = z
  .string()
  .trim()
  .min(1, "Enter a web address.")
  .max(60, "The web address can be up to 60 characters.")
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single dashes in the web address.",
  );

/**
 * Creates a show, with the standard floor plan, or updates one. `slug` is
 * the show being edited, or null to create one. A show's slug never changes,
 * as applications and tables refer to it.
 */
export async function saveShow(
  slug: string | null,
  form: FormData,
): Promise<{ error: string } | undefined> {
  await requireAdmin();
  const parsed = showSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const show = parsed.data;

  if (slug === null) {
    const newSlug = slugSchema.safeParse(form.get("slug"));
    if (!newSlug.success) return { error: newSlug.error.issues[0].message };
    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(shows)
        .values({ slug: newSlug.data, ...show })
        .onConflictDoNothing()
        .returning({ slug: shows.slug });
      if (!row) return false;
      await tx.insert(floorTables).values(layoutTables(newSlug.data));
      return true;
    });
    if (!created) {
      return { error: "Another show already uses that web address." };
    }
  } else {
    const [row] = await db
      .update(shows)
      .set(show)
      .where(eq(shows.slug, slug))
      .returning({ slug: shows.slug });
    if (!row) return { error: "This show no longer exists." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/shows");
}
