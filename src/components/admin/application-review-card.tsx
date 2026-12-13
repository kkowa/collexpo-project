import type { ApplicationToReview } from "@/lib/admin-data";
import {
  formatDate,
  pluralTables,
  TABLE_TYPE_LABELS,
  toIsoDate,
} from "@/lib/format";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { DecisionButtons } from "./decision-buttons";

export function ApplicationReviewCard({
  application,
  vendor,
  showName,
  contact,
}: ApplicationToReview) {
  const tableType =
    application.tableType === "any"
      ? "no preference"
      : TABLE_TYPE_LABELS[application.tableType];
  const details: [string, string | null][] = [
    ["Wants", `${pluralTables(application.tableCount)}, ${tableType}`],
    ["Bringing", application.categories.join(", ")],
    ["Usually sells", vendor.categories.join(", ")],
    ["Needs power", application.needsPower ? "Yes" : "No"],
    ["Near", application.nearVendor],
    ["Contact by", application.notifyBy],
    ["Notes", application.notes],
  ];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-heading text-h2 break-words">
            {vendor.businessName}
          </h2>
          <p className="mt-1 text-body-s break-words text-fg-secondary">
            {[
              contact?.name,
              contact ? contact.email : "Account deleted",
              vendor.phone,
              vendor.state,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>
      <p className="mt-3 text-body-s">
        <strong className="font-semibold">{showName}</strong> · Applied{" "}
        {formatDate(toIsoDate(application.submittedAt), true)}
        {application.decidedAt &&
          ` · Decided ${formatDate(toIsoDate(application.decidedAt), true)}`}
        {vendor.isReturning && " · Returning vendor"}
      </p>
      <dl className="mt-4 mb-5 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
        {details.map(
          ([label, value]) =>
            value && (
              <div key={label} className={label === "Notes" ? "sm:col-span-2" : ""}>
                <dt className="type-label text-label-s font-bold text-fg-secondary">
                  {label}
                </dt>
                <dd className="mt-1 text-body-s break-words whitespace-pre-line">
                  {value}
                </dd>
              </div>
            ),
        )}
      </dl>
      <DecisionButtons
        applicationId={application.id}
        status={application.status}
        vendorName={vendor.businessName}
      />
    </Card>
  );
}
