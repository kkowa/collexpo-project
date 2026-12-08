import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireSignIn } from "@/lib/auth";
import { getVendorProfile } from "@/lib/data";
import { getReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Vendor profile" };

export default async function ProfilePage({
  searchParams,
}: PageProps<"/profile">) {
  await requireSignIn();
  const [query, vendor] = await Promise.all([searchParams, getVendorProfile()]);

  return (
    <main className="mx-auto w-full max-w-[700px] flex-1 px-6 pt-10 pb-22 lg:pt-18">
      <h1 className="type-heading text-h1 lg:text-display-l">Vendor profile</h1>
      <p className="mt-2 mb-6">
        We attach this to every application, so you only fill it in once.
      </p>
      <ProfileForm
        vendor={vendor}
        returnPath={getReturnPath(query.redirect_url)}
      />
    </main>
  );
}
