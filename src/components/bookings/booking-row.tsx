import type { Application, ApplicationStatus, Show } from "@/types";
import { formatShowDates, pluralTables } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

const ACTIONS: Record<ApplicationStatus, { label: string; path: string }> = {
  approved: { label: "Pick tables & pay", path: "tables" },
  "in-review": { label: "Status", path: "status" },
  waitlist: { label: "Status", path: "status" },
  declined: { label: "Details", path: "status" },
};

function getDetail(application: Application) {
  switch (application.status) {
    case "approved":
      return "Approved, tables not picked yet";
    case "in-review":
      return `${pluralTables(application.tableCount)} requested`;
    case "waitlist":
      return `Waitlist #${application.waitlistPosition}`;
    case "declined":
      return "Profile saved for next time";
  }
}

export function BookingRow({
  show,
  application,
}: {
  show: Show;
  application: Application;
}) {
  const action = ACTIONS[application.status];

  return (
    <Card className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
      <div>
        <h2 className="type-heading text-h2">{show.name}</h2>
        <p className="mt-1 text-body-s text-fg-secondary">
          {formatShowDates(show)} · {getDetail(application)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <StatusBadge status={application.status} />
        <ButtonLink
          href={`/shows/${show.slug}/${action.path}`}
          variant="secondary"
          size="sm"
        >
          {action.label}
          <span className="sr-only"> for {show.name}</span>
        </ButtonLink>
      </div>
    </Card>
  );
}
