"use client";

import { useState, useTransition } from "react";
import type { ApplicationStatus } from "@/types";
import { decideApplication, type Decision } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import { useShowLoading } from "@/lib/loading";

const DECISIONS: { value: Decision; label: string }[] = [
  { value: "approved", label: "Approve" },
  { value: "waitlist", label: "Waitlist" },
  { value: "declined", label: "Decline" },
];

export function DecisionButtons({
  applicationId,
  status,
  vendorName,
}: {
  applicationId: number;
  status: ApplicationStatus;
  vendorName: string;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useShowLoading(pending);

  function decide(decision: Decision) {
    setError("");
    startTransition(async () => {
      const result = await decideApplication(applicationId, status, decision);
      if (result) setError(result.error);
    });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {DECISIONS.filter(({ value }) => value !== status).map(
          ({ value, label }) => (
            <Button
              key={value}
              size="sm"
              variant={value === "approved" ? "primary" : "secondary"}
              disabled={pending}
              onClick={() => decide(value)}
            >
              {label}
              <span className="sr-only"> {vendorName}</span>
            </Button>
          ),
        )}
      </div>
      <p role="alert" className="mt-3 text-body-s text-highlight empty:hidden">
        {error}
      </p>
    </div>
  );
}
