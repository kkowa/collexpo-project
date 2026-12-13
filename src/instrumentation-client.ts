import { startNavigation } from "@/lib/loading";

export function onRouterTransitionStart(url: string) {
  startNavigation(url);
}
