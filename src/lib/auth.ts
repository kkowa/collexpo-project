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

/**
 * For choosing what to show, such as the header's admin link. To protect
 * something, use requireAdmin().
 *
 * Reads the role from the session token, so it costs no call to Clerk. The
 * token is refreshed about every minute, so a role change can take that long
 * to show here. If the token has no `metadata` claim (see README), it falls
 * back to asking Clerk.
 */
export async function isAdmin() {
  const { userId, sessionClaims } = await auth();
  if (!userId) return false;
  const metadata = sessionClaims?.metadata;
  if (metadata) return metadata.role === "admin";
  return isAdminNow();
}

/**
 * Asks Clerk for the role now, never from the session token. Use it wherever
 * a stale answer would matter: requireAdmin(), and the no-access page, which
 * would otherwise send a just-removed admin back and forth with /admin.
 */
export async function isAdminNow() {
  const user = await currentUser();
  return user?.publicMetadata.role === "admin";
}

/**
 * Only lets admins through. Call this in every admin page and Server Action.
 *
 * The role is in Clerk's public metadata, which users can read but only the
 * Clerk Dashboard or our server can change. It is read from Clerk on each
 * request, not from the session token, so removing the role takes effect
 * immediately.
 */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) return (await auth()).redirectToSignIn();
  if (user.publicMetadata.role !== "admin") redirect("/admin/no-access");
  return user;
}
