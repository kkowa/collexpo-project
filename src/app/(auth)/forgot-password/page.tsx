import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth/auth-panel";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SiteHeader } from "@/components/layout/site-header";
import { isSignedIn } from "@/lib/auth";
import { getReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Reset password" };

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  const returnPath = getReturnPath((await searchParams).redirect_url);
  if (await isSignedIn()) redirect(returnPath);

  return (
    <>
      <SiteHeader />
      <AuthPanel
        sticker="Vendor account"
        heading={["Forgot your password?"]}
        intro="We'll email you a code so you can choose a new one."
      >
        <ForgotPasswordForm returnPath={returnPath} />
      </AuthPanel>
    </>
  );
}
