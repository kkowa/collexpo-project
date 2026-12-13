import type { Application, Show, ShowStatus } from "@/types";
import { formatDate, pluralTables } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShowSummary } from "./show-summary";

interface ShowCardProps {
  show: Show;
  signedIn: boolean;
  application?: Application;
}

interface CardAction {
  label: string;
  href: string;
  primary: boolean;
}

function getAction(
  show: Show,
  signedIn: boolean,
  status?: ShowStatus,
): CardAction | null {
  const base = `/shows/${show.slug}`;
  if (!signedIn) {
    return {
      label: "Sign in to apply",
      href: "/sign-in",
      primary: show.applicationsOpen,
    };
  }
  switch (status) {
    case "approved":
      return {
        label: "Pick tables & pay →",
        href: `${base}/tables`,
        primary: true,
      };
    case "open":
      return { label: "Apply now →", href: `${base}/apply`, primary: true };
    case "declined":
      return { label: "View details", href: `${base}/status`, primary: false };
    case "in-review":
    case "waitlist":
      return { label: "View status", href: `${base}/status`, primary: false };
    default:
      return null;
  }
}

function getNote(show: Show, application?: Application) {
  switch (application?.status) {
    case "approved":
      return `Approved for ${pluralTables(application.tableCount)}`;
    case "in-review":
      return (
        application.submittedOn &&
        `Sent ${formatDate(application.submittedOn, true)}`
      );
    case "waitlist":
      return `Position #${application.waitlistPosition}`;
    case "declined":
      return (
        application.decidedOn &&
        `Decision sent ${formatDate(application.decidedOn)}`
      );
    default:
      return show.note;
  }
}

export function ShowCard({ show, signedIn, application }: ShowCardProps) {
  const status =
    application?.status ?? (show.applicationsOpen ? "open" : undefined);
  const action = getAction(show, signedIn, status);

  return (
    <Card accent="keyline" fill className="flex flex-col p-6">
      <ShowSummary show={show} status={signedIn ? status : undefined} />
      <p className="mt-2 mb-5 min-h-5 text-body-s text-fg-secondary">
        {getNote(show, application)}
      </p>
      {action && (
        <div className="mt-auto">
          <ButtonLink
            href={action.href}
            variant={action.primary ? "primary" : "secondary"}
            fullWidth
          >
            {action.label}
            <span className="sr-only"> for {show.name}</span>
          </ButtonLink>
        </div>
      )}
    </Card>
  );
}
