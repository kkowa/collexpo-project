"use client";

import { useEffect, useState } from "react";
import { BlockingDialog } from "@/components/ui/blocking-dialog";
import { ButtonLink } from "@/components/ui/button";

/** Counts down the hold saved in the database. */
export function HoldTimer({
  initialSeconds,
  floorPlanHref,
}: {
  initialSeconds: number;
  floorPlanHref: string;
}) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const expiresAt = Date.now() + initialSeconds * 1000;
    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((expiresAt - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
      if (remaining === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [initialSeconds]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <>
      <p
        role="timer"
        className="type-label rounded-sm border border-fg px-2 py-1 text-label-m tabular-nums"
      >
        Held {minutes}:{seconds}
      </p>
      {secondsLeft === 0 && (
        <BlockingDialog
          title="Your hold has ended"
          body="Your selected tables are back on the floor plan for other vendors. Return to the previous screen to see which tables are free."
          action={
            <ButtonLink href={floorPlanHref}>Back to floor plan</ButtonLink>
          }
        />
      )}
    </>
  );
}
