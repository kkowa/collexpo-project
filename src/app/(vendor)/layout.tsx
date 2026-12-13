import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { getSession } from "@/lib/session";

/**
 * Sends signed-out visitors to sign-in. This is navigation, not security: when
 * real data arrives, each query must also check the user.
 */
export default async function VendorLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await getSession())) redirect("/sign-in");

  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
