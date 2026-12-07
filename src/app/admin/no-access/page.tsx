import { currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { SignOutButton } from "@/components/auth/sign-out-button";

export const metadata: Metadata = {
  title: "No admin access",
  robots: { index: false },
};

export default async function NoAccessPage() {
  const user = await currentUser();
  if (!user) redirect("/admin/sign-in");
  // The role may have been granted since they were sent here.
  if (user.publicMetadata.role === "admin") redirect("/admin");

  return (
    <>
      <AdminHeader>
        <SignOutButton redirectUrl="/admin/sign-in" />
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
