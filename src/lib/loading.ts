import { useEffect, useSyncExternalStore } from "react";

// Whether a page or an action is loading, for the bar under the header.

const listeners = new Set<() => void>();
let pendingActions = 0;
let navigating = false;
let giveUp: ReturnType<typeof setTimeout> | undefined;

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isLoading() {
  return navigating || pendingActions > 0;
}

/** Called by instrumentation-client.ts when a page change starts. */
export function startNavigation(url: string) {
  const next = new URL(url, location.href);
  // Only a new page changes the address, which is what ends the loading.
  if (next.pathname + next.search === location.pathname + location.search) {
    return;
  }
  navigating = true;
  clearTimeout(giveUp);
  // In case it redirects back to this page, which ends nothing.
  giveUp = setTimeout(endNavigation, 15_000);
  emit();
}

/** Called once the new page's address is shown. */
export function endNavigation() {
  clearTimeout(giveUp);
  if (!navigating) return;
  navigating = false;
  emit();
}

export function useIsLoading() {
  return useSyncExternalStore(subscribe, isLoading, () => false);
}

/** Shows the bar while `pending` is true, such as while a form saves. */
export function useShowLoading(pending: boolean) {
  useEffect(() => {
    if (!pending) return;
    pendingActions++;
    emit();
    return () => {
      pendingActions--;
      emit();
    };
  }, [pending]);
}
