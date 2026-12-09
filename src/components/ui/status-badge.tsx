import type { ShowStatus } from "@/types";

const BADGES: Record<ShowStatus, { label: string; className: string }> = {
  approved: {
    label: "Approved",
    className: "border-highlight bg-highlight text-page",
  },
  open: { label: "Open", className: "border-pink bg-pink text-page" },
  "in-review": { label: "In review", className: "border-info text-info" },
  waitlist: { label: "Waitlist", className: "border-fg text-fg" },
  declined: {
    label: "Not this time",
    className: "border-line-input text-fg-secondary",
  },
};

export function StatusBadge({ status }: { status: ShowStatus }) {
  const { label, className } = BADGES[status];
  return (
    <span
      className={`type-label inline-block shrink-0 rounded-sm border px-1.5 py-1 text-label-s whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  );
}
