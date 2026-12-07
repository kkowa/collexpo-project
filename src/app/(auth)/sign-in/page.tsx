import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <AuthPanel mode="sign-in" />
    </>
  );
}
