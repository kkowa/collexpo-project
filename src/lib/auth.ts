import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { VendorProfile } from "@/types";
import { vendor as sampleVendor } from "./mock-data";

export async function isSignedIn() {
  return (await auth()).userId !== null;
}

/**
 * Sends signed-out visitors to sign-in, then back to the page they wanted.
 * Call this in every vendor page and Server Action, not in a layout: layouts
 * don't run again when the user moves between pages.
 */
export async function requireSignIn() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();
  return userId;
}

/**
 * The signed-in vendor. Name and email come from Clerk. The business details
 * are sample data until vendor profiles are stored in PostgreSQL.
 */
export async function requireVendor(): Promise<VendorProfile> {
  await requireSignIn();
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  return {
    ...sampleVendor,
    contactName: user?.fullName ?? email,
    email,
  };
}

/**
 * Only lets admins through. Call this in every admin page and Server Action.
 *
 * The role is in Clerk's public metadata, which users can read but only the
 * Clerk Dashboard or our server can change. It is read from Clerk on each
 * request, so removing the role takes effect immediately.
 */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect("/admin/sign-in");
  if (user.publicMetadata.role !== "admin") redirect("/admin/no-access");
  return user;
}
