import Link from "next/link";
import { startDemoSession } from "@/lib/session-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/icons";
import { Sticker } from "@/components/ui/sticker";
import { TextField } from "@/components/ui/text-field";

const COPY = {
  "sign-in": {
    heading: ["Welcome back."],
    intro: "Check your applications, pick your tables and see your bookings.",
    title: "Sign in",
    switchLabel: "New here? Create an account",
    switchHref: "/sign-up",
  },
  "sign-up": {
    heading: ["Set up once.", "Apply in one click."],
    intro: "Make your vendor profile and reuse it for every Collexpo show.",
    title: "Create account",
    switchLabel: "Already have an account? Sign in",
    switchHref: "/sign-in",
  },
};

/**
 * Layout only, until Clerk is added. The fields have no `name`, so nothing
 * typed here is sent to the server. Both buttons start the demo session.
 */
export function AuthPanel({ mode }: { mode: "sign-in" | "sign-up" }) {
  const copy = COPY[mode];

  return (
    <main className="mx-auto grid w-full max-w-[1110px] flex-1 content-start items-center gap-8 px-5 pt-9 pb-18 sm:px-6 lg:grid-cols-[1fr_506px] lg:gap-12 lg:pt-19">
      <div>
        <Sticker>Vendor account</Sticker>
        <h1 className="type-heading mt-4 text-h1 lg:text-display-l">
          {copy.heading.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-4 max-w-[440px] text-body-l">{copy.intro}</p>
      </div>
      <Card accent="keyline" className="p-6 lg:p-8">
        <form action={startDemoSession}>
          <h2 className="type-heading text-h1">{copy.title}</h2>
          <button
            type="submit"
            formNoValidate
            className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-md bg-fg font-semibold text-neutral-600 transition-colors hover:bg-neutral-200"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <div className="my-4 flex items-center gap-4 text-body-s text-fg-secondary before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            or
          </div>
          <div className="space-y-4">
            {mode === "sign-up" && (
              <TextField
                label="Your name"
                autoComplete="name"
                placeholder="E.g. John Smith"
                required
              />
            )}
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@yourstore.com.au"
              required
            />
            <TextField
              label="Password"
              type="password"
              autoComplete={
                mode === "sign-up" ? "new-password" : "current-password"
              }
              placeholder="••••••••"
              required
            />
            <Button type="submit" fullWidth>
              {copy.title} →
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-3 text-body-s">
            <Link
              href={copy.switchHref}
              className="text-info underline hover:text-fg"
            >
              {copy.switchLabel}
            </Link>
            {/* Plain text for now: Clerk provides this flow. */}
            <span className="text-fg-secondary">Forgot password?</span>
          </div>
        </form>
      </Card>
    </main>
  );
}
