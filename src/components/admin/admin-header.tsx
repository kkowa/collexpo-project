import type { ReactNode } from "react";
import { LoadingBar } from "@/components/layout/loading-bar";
import { Logo } from "@/components/layout/logo";

export function AdminHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="bg-page">
      <div className="mx-auto flex min-h-20 max-w-[1248px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="type-label text-label-m text-fg-secondary">
            Admin
          </span>
        </div>
        {children}
      </div>
      <LoadingBar />
    </header>
  );
}
