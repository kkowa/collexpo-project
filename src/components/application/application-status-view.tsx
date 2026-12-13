import type { Application, ApplicationStatus, Show } from "@/types";
import { summariseApplication } from "@/lib/format";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { Card, type CardAccent } from "@/components/ui/card";
import { BellIcon } from "@/components/ui/icons";
import { Sticker } from "@/components/ui/sticker";
import { ProgressSteps, type ProgressStep } from "./progress-steps";

interface StatusContent {
  accent: CardAccent;
  title: string;
  body: string;
  /** The middle two steps. The first and last are shared by every status. */
  review: ProgressStep;
  decision: ProgressStep;
}

const REVIEW_DETAIL = "Profile, stock and table mix checked by hand";
const DECISION_SENT = "Notification sent by email and in your account";
const DECISION_PENDING: ProgressStep = {
  title: "Decision",
  detail: "You'll be notified either way",
  state: "upcoming",
};

function getContent(show: Show, application: Application): StatusContent {
  const contents: Record<ApplicationStatus, StatusContent> = {
    approved: {
      accent: "pink",
      title: "You're in. Pick your tables.",
      body: `You've got a spot at ${show.name}. Choose your tables on the floor plan and pay to lock them in. Approved spots are held for 72 hours.`,
      review: { title: "Review", detail: REVIEW_DETAIL, state: "done" },
      decision: { title: "Approved", detail: DECISION_SENT, state: "done" },
    },
    "in-review": {
      accent: "info",
      title: "Got it. We're reviewing.",
      body: `Your application for ${show.name} is with George's team. Most decisions take 3–5 business days. The floor plan unlocks here once you're approved.`,
      review: { title: "Review", detail: REVIEW_DETAIL, state: "current" },
      decision: DECISION_PENDING,
    },
    waitlist: {
      accent: "white",
      title: "You're on the waitlist",
      body: `${show.name} is full for your category right now. You're #${application.waitlistPosition} on the list and we'll tell you the moment a table opens up.`,
      review: {
        title: "On the waitlist",
        detail: `Position #${application.waitlistPosition}`,
        state: "current",
      },
      decision: DECISION_PENDING,
    },
    declined: {
      accent: "muted",
      title: "Not this time",
      body: `We couldn't fit you in for ${show.name}. We had a lot of singles applications and needed to keep the floor balanced. Your profile stays saved for the next show.`,
      review: { title: "Review", detail: REVIEW_DETAIL, state: "done" },
      decision: {
        title: "Not approved",
        detail: DECISION_SENT,
        state: "failed",
      },
    },
  };
  return contents[application.status];
}

export function ApplicationStatusView({
  show,
  application,
}: {
  show: Show;
  application: Application;
}) {
  const { accent, title, body, review, decision } = getContent(
    show,
    application,
  );
  const approved = application.status === "approved";
  const awaitingDecision =
    application.status === "in-review" || application.status === "waitlist";

  return (
    <main className="mx-auto w-full max-w-[820px] flex-1 px-6 pt-8 pb-20 lg:pt-15">
      <BackLink href="/shows">All shows</BackLink>
      <div className="mt-5 space-y-5">
        <Card accent={accent} className="px-6 pt-8 pb-10 lg:p-12">
          <Sticker>{show.name}</Sticker>
          <h1 className="type-heading mt-5 text-h1 lg:text-display-xl">
            {title}
          </h1>
          <p className="mt-4 max-w-[580px] text-body-l">{body}</p>
          {approved && (
            <div className="mt-5">
              <ButtonLink href={`/shows/${show.slug}/tables`}>
                Pick tables & pay →
              </ButtonLink>
            </div>
          )}
        </Card>
        {awaitingDecision && (
          <div className="flex items-center gap-4 rounded-lg border border-line p-4 lg:px-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-info text-page">
              <BellIcon />
            </span>
            <p className="text-body-s">
              You&apos;ll get a notification here and by{" "}
              <strong className="font-semibold">{application.notifyBy}</strong>{" "}
              as soon as there&apos;s a decision. No need to keep checking.
            </p>
          </div>
        )}
        <ProgressSteps
          steps={[
            {
              title: "Application sent",
              detail: summariseApplication(application),
              state: "done",
            },
            review,
            decision,
            {
              title: "Pick tables & pay",
              detail: "Floor plan unlocks once approved",
              state: approved ? "current" : "upcoming",
            },
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/shows" variant="secondary" size="sm">
            Other shows
          </ButtonLink>
          <ButtonLink href="/bookings" variant="secondary" size="sm">
            My bookings
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
