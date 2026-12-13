import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth/auth-panel";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SiteHeader } from "@/components/layout/site-header";
import { isSignedIn } from "@/lib/auth";
import { getAfterSignInPath, getReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Reset password" };

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  const { redirect_url: redirectUrl } = await searchParams;
  if (await isSignedIn()) redirect(getAfterSignInPath(redirectUrl));

  return (
    <>
      <SiteHeader />
      <AuthPanel
        sticker="Vendor account"
        heading={["Forgot your password?"]}
        intro="We'll email you a code so you can choose a new one."
      >
        <ForgotPasswordForm
          returnPath={redirectUrl ? getReturnPath(redirectUrl) : undefined}
        />
      </AuthPanel>
    </>
  );
}
