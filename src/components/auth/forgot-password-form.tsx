"use client";

import { useSignIn } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useShowLoading } from "@/lib/loading";
import { getAfterSignInPath } from "@/lib/return-path";

type Step = "email" | "code" | "password" | "changed";

const linkClass = "cursor-pointer text-info underline hover:text-fg";

/** `returnPath` is the page to open afterwards, if there is one. */
export function ForgotPasswordForm({ returnPath }: { returnPath?: string }) {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  const busy = fetchStatus === "fetching";
  useShowLoading(busy);
  const { identifier, code, password } = errors.fields;
  const error = identifier ?? code ?? password ?? errors.global?.[0];
  const signInHref = {
    pathname: "/sign-in",
    query: returnPath ? { redirect_url: returnPath } : {},
  };

  async function sendCode(address: string) {
    setNotice("");
    const created = await signIn.create({ identifier: address });
    if (created.error) return;

    const canReset = signIn.supportedFirstFactors.some(
      (factor) => factor.strategy === "reset_password_email_code",
    );
    if (!canReset) {
      setNotice(
        "This account can't reset a password by email. Try signing in with Google.",
      );
      return;
    }

    const sent = await signIn.resetPasswordEmailCode.sendCode();
    if (sent.error) return;
    if (step === "code") setNotice("We sent a new code.");
    setEmail(address);
    setStep("code");
  }

  async function changeEmail() {
    setNotice("");
    await signIn.reset();
    setStep("email");
  }

  async function verifyCode(value: string) {
    setNotice("");
    const { error } = await signIn.resetPasswordEmailCode.verifyCode({
      code: value,
    });
    if (!error) setStep("password");
  }

  async function changePassword(value: string) {
    const { error } = await signIn.resetPasswordEmailCode.submitPassword({
      password: value,
      signOutOfOtherSessions: true,
    });
    if (error) return;

    // The password is changed, but this account needs another step to sign in,
    // such as two-factor. Clerk's sign-in form handles those.
    if (signIn.status !== "complete") {
      setStep("changed");
      return;
    }

    await signIn.finalize({
      navigate: ({ decorateUrl }) => {
        const url = decorateUrl(getAfterSignInPath(returnPath));
        if (url.startsWith("http")) window.location.href = url;
        else router.push(url);
      },
    });
  }

  if (step === "changed") {
    return (
      <div className="p-6 lg:p-8">
        <h2 className="type-heading text-h1">Password changed</h2>
        <p className="mt-2 mb-6">Sign in with your new password to continue.</p>
        <ButtonLink href={signInHref} fullWidth>
          Sign in →
        </ButtonLink>
      </div>
    );
  }

  return (
    <form
      // A new form for each step, so autoFocus moves to its field.
      key={step}
      className="space-y-5 p-6 lg:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (step === "email") sendCode(String(data.get("email")).trim());
        if (step === "code") verifyCode(String(data.get("code")).trim());
        if (step === "password") changePassword(String(data.get("password")));
      }}
    >
      {step === "email" && (
        <>
          <h2 className="type-heading text-h1">Reset password</h2>
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={email}
            required
            autoFocus
          />
        </>
      )}
      {step === "code" && (
        <>
          <div>
            <h2 className="type-heading text-h1">Check your email</h2>
            <p className="mt-2 break-words">
              Enter the 6-digit code we sent to {email}.
            </p>
          </div>
          <TextField
            label="Code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            autoFocus
          />
        </>
      )}
      {step === "password" && (
        <>
          <h2 className="type-heading text-h1">Choose a new password</h2>
          <TextField
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            autoFocus
          />
          <p className="text-body-s text-fg-secondary">
            This signs you out on your other devices.
          </p>
        </>
      )}

      <p role="alert" className="text-body-s text-highlight empty:hidden">
        {notice || error?.longMessage || error?.message}
      </p>

      <Button type="submit" fullWidth disabled={busy}>
        {step === "email" && "Send code →"}
        {step === "code" && "Continue →"}
        {step === "password" && "Save and sign in →"}
      </Button>

      {step === "code" ? (
        <div className="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            className={linkClass}
            disabled={busy}
            onClick={() => sendCode(email)}
          >
            Send a new code
          </button>
          <button
            type="button"
            className={linkClass}
            disabled={busy}
            onClick={changeEmail}
          >
            Use a different email
          </button>
        </div>
      ) : (
        <Link href={signInHref} className={`inline-block ${linkClass}`}>
          Back to sign in
        </Link>
      )}
    </form>
  );
}
