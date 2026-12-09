"use client";

import { useEffect, useState } from "react";
import { useIsLoading } from "@/lib/loading";

/** The blue and pink line under the header. Its colours move while loading. */
export function LoadingBar() {
  const loading = useIsLoading();
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!loading) return;
    // Quick loads don't need it.
    const timer = setTimeout(() => setMoving(true), 100);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div
      aria-hidden
      className={`h-[3px] ${moving ? "loading-bar" : "keyline"}`}
      // Stops after a full turn, where it looks the same as when still.
      onAnimationIteration={() => {
        if (!loading) setMoving(false);
      }}
    />
  );
}
