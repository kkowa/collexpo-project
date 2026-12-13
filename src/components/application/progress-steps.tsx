import { Card } from "@/components/ui/card";

export interface ProgressStep {
  title: string;
  detail: string;
  state: "done" | "failed" | "current" | "upcoming";
}

const STATES: Record<
  ProgressStep["state"],
  { label: string; symbol?: string; className: string }
> = {
  done: { label: "Done", symbol: "✓", className: "bg-fg text-page" },
  failed: { label: "Unsuccessful", symbol: "×", className: "bg-fg text-page" },
  current: { label: "Current step", className: "bg-pink text-page" },
  upcoming: {
    label: "Not started",
    className: "border border-line-input bg-page text-fg-secondary",
  },
};

export function ProgressSteps({ steps }: { steps: ProgressStep[] }) {
  return (
    <Card className="p-6 lg:p-8">
      <ol>
        {steps.map((step, index) => {
          const state = STATES[step.state];
          return (
            <li
              key={step.title}
              aria-current={step.state === "current" ? "step" : undefined}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-8.5 bottom-0 left-4 w-px bg-line-input"
                />
              )}
              <span
                aria-hidden
                className={`type-label grid size-8.5 shrink-0 place-items-center rounded-md text-label-l ${state.className}`}
              >
                {state.symbol ?? index + 1}
              </span>
              <div className="pt-1">
                <p className="type-heading text-h4">
                  {step.title}
                  <span className="sr-only"> ({state.label})</span>
                </p>
                <p className="mt-0.5 text-body-s text-fg-secondary">
                  {step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
