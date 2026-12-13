import type { ReactNode } from "react";

/** The tilted blue name tag used above headings. */
export function Sticker({ children }: { children: ReactNode }) {
  return (
    <span className="type-label inline-block -rotate-4 border-2 border-page bg-info px-3 py-2 text-label-m text-page outline-2 outline-fg">
      {children}
    </span>
  );
}
