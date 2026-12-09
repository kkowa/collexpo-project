import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";
type Size = "sm" | "md";

interface ButtonStyle {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: ButtonStyle) {
  return [
    "type-label inline-flex shrink-0 items-center justify-center rounded-md text-center transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" ? "min-h-11 px-4 text-label-m" : "min-h-12 px-6 text-label-l",
    variant === "primary"
      ? "bg-cta text-fg enabled:hover:bg-cta-hover [a&]:hover:bg-cta-hover"
      : "border-2 border-fg text-fg enabled:hover:bg-fg enabled:hover:text-page [a&]:hover:bg-fg [a&]:hover:text-page",
    fullWidth && "w-full",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant,
  size,
  fullWidth,
  type = "button",
  ...props
}: ButtonStyle & Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, fullWidth })}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  ...props
}: ButtonStyle & Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link className={buttonClass({ variant, size, fullWidth })} {...props} />
  );
}
