import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-header";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default async function AdminPage() {
  const admin = await requireAdmin();

  return (
    <>
      <AdminHeader>
        <SignOutButton redirectUrl="/admin/sign-in" />
      </AdminHeader>
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pt-10 pb-20 lg:pt-18">
        <h1 className="type-heading text-display-l">Admin</h1>
        <p className="mt-3 text-body-l">
          Signed in as {admin.primaryEmailAddress?.emailAddress}.
        </p>
        {/* Application review goes here once PostgreSQL is set up. */}
      </main>
    </>
  );
}
