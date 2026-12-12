"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Applications" },
  { href: "/admin/shows", label: "Shows" },
  { href: "/admin/accounts", label: "Accounts" },
  { href: "/", label: "Main site" },
];

const linkClass =
  "type-label py-2 text-label-m transition-colors hover:text-highlight";

export function AdminNavLinks() {
  const pathname = usePathname();

  return LINKS.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={linkClass}
    >
      {label}
    </Link>
  ));
}
