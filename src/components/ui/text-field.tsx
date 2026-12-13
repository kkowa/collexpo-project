import type { ComponentProps } from "react";

const controlClass =
  "w-full rounded-md border border-line-input bg-page px-4 text-body-m text-fg placeholder:text-fg-tertiary hover:border-fg-secondary";

export function TextField({
  label,
  ...props
}: { label: string } & Omit<ComponentProps<"input">, "className">) {
  return (
    <label className="block">
      <span className="type-label mb-2 block text-label-s font-bold text-fg-secondary">
        {label}
      </span>
      <input className={`${controlClass} h-12`} {...props} />
    </label>
  );
}

export function TextAreaField({
  label,
  ...props
}: { label: string } & Omit<ComponentProps<"textarea">, "className">) {
  return (
    <label className="block">
      <span className="type-label mb-2 block text-label-s font-bold text-fg-secondary">
        {label}
      </span>
      <textarea className={`${controlClass} block min-h-22 py-4`} {...props} />
    </label>
  );
}
