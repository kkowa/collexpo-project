import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { AuthPanel } from "@/components/auth/auth-panel";
import { isSignedIn } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false },
};

export default async function AdminSignInPage() {
  if (await isSignedIn()) redirect("/admin");

  return (
    <>
      <AdminHeader />
      <AuthPanel
        sticker="Staff only"
        heading={["Admin sign in"]}
        intro="For the Collexpo team. Vendors sign in from the main site."
      >
        {/* Never creates accounts, including through Google. */}
        <SignIn
          path="/admin/sign-in"
          withSignUp={false}
          transferable={false}
          forceRedirectUrl="/admin"
          appearance={{ elements: { footerAction: "hidden" } }}
        />
      </AuthPanel>
    </>
  );
}
