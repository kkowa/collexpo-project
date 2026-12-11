"use client";

import Link from "next/link";
import {
  startTransition,
  useCallback,
  useOptimistic,
  useRef,
  useState,
} from "react";
import type { AppNotification } from "@/types";
import { BellIcon } from "@/components/ui/icons";
import { markNotificationsRead } from "@/lib/actions";
import { useDismiss } from "./use-dismiss";

const KINDS: Record<
  AppNotification["kind"],
  { symbol: string; className: string }
> = {
  approved: { symbol: "✓", className: "bg-highlight" },
  declined: { symbol: "×", className: "bg-fg-secondary" },
  waitlist: { symbol: "…", className: "bg-fg" },
  received: { symbol: "↑", className: "bg-info" },
  "new-application": { symbol: "↑", className: "bg-info" },
  "new-account": { symbol: "+", className: "bg-pink" },
};

interface NotificationsMenuProps {
  notifications: AppNotification[];
  /** A Server Action that marks everything up to now as read. */
  markRead?: () => Promise<void>;
  emptyText?: string;
}

export function NotificationsMenu({
  notifications,
  markRead = markNotificationsRead,
  emptyText = "Nothing yet. Updates on your applications show up here.",
}: NotificationsMenuProps) {
  const [items, setItems] = useOptimistic(notifications);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const unread = items.filter((item) => !item.read).length;

  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative grid size-11 place-items-center rounded-md border border-line-input bg-surface transition-colors hover:border-fg"
      >
        <BellIcon />
        {unread > 0 && (
          <span
            aria-hidden
            className="type-label absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-pink text-xs text-page"
          >
            {unread}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Notifications"
          className="absolute inset-x-2 top-full max-h-[400px] overflow-y-auto rounded-lg border border-line bg-surface shadow-2xl sm:inset-x-auto sm:right-0 sm:mt-4 sm:w-[400px]"
        >
          <div className="flex items-center justify-between p-4">
            <h2 className="type-heading text-h3">Notifications</h2>
            <button
              type="button"
              disabled={unread === 0}
              onClick={() =>
                startTransition(async () => {
                  setItems(items.map((item) => ({ ...item, read: true })));
                  await markRead();
                })
              }
              className="text-body-s text-fg-secondary enabled:hover:text-fg disabled:opacity-50"
            >
              Mark all read
            </button>
          </div>
          {items.length === 0 && (
            <p className="border-t border-line p-4 text-body-s text-fg-secondary">
              {emptyText}
            </p>
          )}
          <ul>
            {items.map((item) => {
              const kind = KINDS[item.kind];
              return (
                <li key={item.id} className="border-t border-line">
                  <Link
                    href={item.href}
                    onClick={close}
                    className={`flex gap-3 p-4 transition-colors hover:bg-surface-raised ${item.read ? "" : "bg-surface-raised"}`}
                  >
                    <span
                      aria-hidden
                      className={`grid size-8 shrink-0 place-items-center rounded-md font-semibold text-page ${kind.className}`}
                    >
                      {kind.symbol}
                    </span>
                    <span>
                      <span className="type-heading block text-h4">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-body-s">
                        {item.body}
                      </span>
                      <span className="mt-1 block text-caption text-fg-secondary">
                        {item.meta}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
