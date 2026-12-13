"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "./use-dismiss";

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-md border border-line-input"
      >
        <span aria-hidden className="grid gap-[5px]">
          <span className="h-0.5 w-[18px] bg-fg" />
          <span className="h-0.5 w-[18px] bg-fg" />
          <span className="h-0.5 w-[18px] bg-fg" />
        </span>
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) close();
          }}
          className="absolute inset-x-0 top-full flex flex-col items-start gap-4 border-b border-line bg-surface p-6"
        >
          {children}
        </nav>
      )}
    </div>
  );
}
