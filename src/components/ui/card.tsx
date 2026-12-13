import type { ReactNode } from "react";

export type CardAccent = "keyline" | "pink" | "info" | "white" | "muted";

const ACCENTS: Record<CardAccent, string> = {
  keyline: "keyline h-[3px]",
  pink: "h-1.5 bg-pink",
  info: "h-1.5 bg-info",
  white: "h-1.5 bg-fg",
  muted: "h-1.5 bg-line-input",
};

interface CardProps {
  accent?: CardAccent;
  /** Stretch to match the tallest card in a row. */
  fill?: boolean;
  className?: string;
  children: ReactNode;
}

export function Card({
  accent,
  fill = false,
  className = "p-6",
  children,
}: CardProps) {
  const height = fill ? "h-full" : "";

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-surface ${height}`}
    >
      {accent && (
        <div
          aria-hidden
          className={`absolute inset-x-0 top-0 ${ACCENTS[accent]}`}
        />
      )}
      <div className={`${height} ${className}`}>{children}</div>
    </div>
  );
}
