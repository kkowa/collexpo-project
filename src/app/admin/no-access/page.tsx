import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { isAdminNow, isSignedIn } from "@/lib/auth";

export const metadata: Metadata = {
  title: "No admin access",
  robots: { index: false },
};

export default async function NoAccessPage() {
  if (!(await isSignedIn())) redirect("/sign-in?redirect_url=/admin");
  // The role may have been granted since they were sent here.
  if (await isAdminNow()) redirect("/admin");

  return (
    <>
      <AdminHeader>
        <SignOutButton redirectUrl="/sign-in" />
      </AdminHeader>
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pt-10 pb-20 lg:pt-18">
        <h1 className="type-heading text-display-l">No admin access</h1>
        <p className="mt-3 max-w-[650px] text-body-l">
          This account isn&apos;t an admin. Sign out to use a different one.
        </p>
      </main>
    </>
  );
}
