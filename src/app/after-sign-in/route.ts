import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { isAdmin, isSignedIn } from "@/lib/auth";
import { getReturnPath } from "@/lib/return-path";

/**
 * Everyone signs in on /sign-in and lands here. Anyone heading to a particular
 * page goes back to it. Otherwise admins go to /admin and vendors to /shows.
 */
export async function GET(request: NextRequest) {
  const redirectUrl = request.nextUrl.searchParams.get("redirect_url") || null;
  if (!(await isSignedIn())) {
    redirect(`/sign-in?${request.nextUrl.searchParams}`);
  }
  if (redirectUrl === null && (await isAdmin())) redirect("/admin");
  redirect(getReturnPath(redirectUrl ?? undefined));
}
