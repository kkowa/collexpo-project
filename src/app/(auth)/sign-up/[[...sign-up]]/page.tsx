import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <SiteHeader />
      <AuthPanel
        sticker="Vendor account"
        heading={["Set up once.", "Apply in one click."]}
        intro="Make your vendor profile and reuse it for every Collexpo show."
      >
        <SignUp
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/shows"
          signInFallbackRedirectUrl="/shows"
        />
      </AuthPanel>
    </>
  );
}
