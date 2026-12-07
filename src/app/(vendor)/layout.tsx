import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";

/** Shared header only. Each page checks sign-in itself (see lib/auth.ts). */
export default function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
