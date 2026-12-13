import { cookies } from "next/headers";
import type { Session } from "@/types";
import { vendor } from "./mock-data";

export const DEMO_COOKIE = "collexpo-demo-session";

/**
 * NOT real authentication. A plain cookie switches between the signed-in and
 * signed-out designs. Replace the body with Clerk's `auth()`.
 */
export async function getSession(): Promise<Session | null> {
  return (await cookies()).has(DEMO_COOKIE) ? { vendor } : null;
}
