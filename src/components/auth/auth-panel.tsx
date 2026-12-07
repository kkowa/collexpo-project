import type { ReactNode } from "react";
import { Sticker } from "@/components/ui/sticker";

interface AuthPanelProps {
  sticker: string;
  /** One entry per line. */
  heading: string[];
  intro: string;
  /** The Clerk form. */
  children: ReactNode;
}

export function AuthPanel({
  sticker,
  heading,
  intro,
  children,
}: AuthPanelProps) {
  return (
    <main className="mx-auto grid w-full max-w-[1110px] flex-1 content-start items-center gap-8 px-5 pt-9 pb-18 sm:px-6 lg:grid-cols-[1fr_506px] lg:gap-12 lg:pt-19">
      <div>
        <Sticker>{sticker}</Sticker>
        <h1 className="type-heading mt-4 text-h1 lg:text-display-l">
          {heading.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-4 max-w-[440px] text-body-l">{intro}</p>
      </div>
      <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-surface">
        {children}
        <div aria-hidden className="keyline absolute inset-x-0 top-0 h-[3px]" />
      </div>
    </main>
  );
}
