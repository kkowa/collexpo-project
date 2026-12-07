import Link from "next/link";
import type { ReactNode } from "react";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="type-label inline-block py-1 text-label-m text-fg-secondary transition-colors hover:text-fg"
    >
      <span aria-hidden>← </span>
      {children}
    </Link>
  );
}
