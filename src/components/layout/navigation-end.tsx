"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { endNavigation } from "@/lib/loading";

/** Ends the loading bar once a new page's address is shown. */
export function NavigationEnd() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(endNavigation, [pathname, searchParams]);
  return null;
}
