"use client";

import { useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function SignOutButton({ redirectUrl = "/" }: { redirectUrl?: string }) {
  const { signOut } = useClerk();

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => signOut({ redirectUrl })}
    >
      Sign out
    </Button>
  );
}
