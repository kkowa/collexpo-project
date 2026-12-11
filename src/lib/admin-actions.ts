"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { applications, applicationStatus, floorTables } from "@/db/schema";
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
