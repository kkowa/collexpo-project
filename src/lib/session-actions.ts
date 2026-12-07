"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE } from "./session";

// Placeholder actions: no credentials are read. Delete when Clerk is added.

export async function startDemoSession() {
  (await cookies()).set(DEMO_COOKIE, "1", { httpOnly: true, sameSite: "lax" });
  redirect("/shows");
}

export async function endDemoSession() {
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/");
}
