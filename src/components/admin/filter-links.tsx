import Link, { type LinkProps } from "next/link";

interface FilterLinksProps {
  label: string;
  items: { label: string; href: LinkProps["href"]; current: boolean }[];
}

export function FilterLinks({ label, items }: FilterLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className="flex min-h-10 items-center rounded-md border border-line-input px-3 font-semibold transition-colors hover:border-fg aria-[current=page]:border-info aria-[current=page]:bg-info aria-[current=page]:text-page"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
