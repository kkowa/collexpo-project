import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <SiteHeader />
      <AuthPanel mode="sign-up" />
    </>
  );
}
