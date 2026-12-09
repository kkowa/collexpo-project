import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getVendorProfile } from "./data";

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
 * The signed-in vendor's profile. Vendors who haven't filled it in are sent to
 * do that first, then on to `returnPath`.
 */
export async function requireVendor(returnPath: string) {
  await requireSignIn();
  const vendor = await getVendorProfile();
  if (!vendor) {
    redirect(`/profile?redirect_url=${encodeURIComponent(returnPath)}`);
  }
  return vendor;
}

/** For choosing what to show. To protect something, use requireAdmin(). */
export async function isAdmin() {
  const user = await currentUser();
  return user?.publicMetadata.role === "admin";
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
  if (!user) return (await auth()).redirectToSignIn();
  if (!(await isAdmin())) redirect("/admin/no-access");
  return user;
}
