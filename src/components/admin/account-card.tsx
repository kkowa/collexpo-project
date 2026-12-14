import type { ReactNode } from "react";
import type { Account } from "@/lib/admin-data";
import { formatDate, toIsoDate } from "@/lib/format";
import { Card } from "@/components/ui/card";

function day(date: Date) {
  return formatDate(toIsoDate(date), true);
}

export function AccountCard({
  name,
  email,
  isAdmin,
  createdAt,
  lastSignInAt,
  vendor,
  applicationCount,
}: Account) {
  const details: [string, string | null][] = vendor
    ? [
        ["Phone", vendor.phone],
        ["State", vendor.state],
        ["Sells", vendor.categories.join(", ")],
        [
          "Applications",
          applicationCount === 0 ? "None yet" : String(applicationCount),
        ],
      ]
    : [];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-heading text-h2 break-words">
            {vendor?.businessName ?? name ?? email ?? "No name"}
          </h2>
          <p className="mt-1 text-body-s break-words text-fg-secondary">
            {[vendor && name, email].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && <Tag className="border-info text-info">Admin</Tag>}
          {vendor?.isReturning && (
            <Tag className="border-fg text-fg">Returning</Tag>
          )}
          {!vendor && !isAdmin && (
            <Tag className="border-line-input text-fg-secondary">
              No profile yet
            </Tag>
          )}
        </div>
      </div>
      <p className="mt-3 text-body-s">
        Joined {day(createdAt)}
        {lastSignInAt && ` · Last signed in ${day(lastSignInAt)}`}
      </p>
      {details.length > 0 && (
        <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="type-label text-label-s font-bold text-fg-secondary">
                {label}
              </dt>
              <dd className="mt-1 text-body-s break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

function Tag({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`type-label inline-block shrink-0 rounded-sm border px-1.5 py-1 text-label-s whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}
