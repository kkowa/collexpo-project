import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SiteHeader } from "@/components/layout/site-header";
import { getAfterSignInPath, getReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in/[[...sign-in]]">) {
  const { redirect_url: redirectUrl } = await searchParams;
  const returnPath = getReturnPath(redirectUrl);

  return (
    <>
      <SiteHeader />
      <AuthPanel
        sticker="Vendor account"
        heading={["Welcome back."]}
        intro="Check your applications, pick your tables and see your bookings. The Collexpo team signs in here too."
      >
        {/*
          Clerk's wrappers use `contents`, so its "Create an account" link and
          our "Forgot password?" link can share a row of this grid.
        */}
        <div className="isolate grid grid-cols-[1fr_auto] items-center">
          <SignIn
            path="/sign-in"
            signUpUrl="/sign-up"
            withSignUp={false}
            // Admins sign in here too. This checks the role and sends them
            // on to /admin.
            forceRedirectUrl={getAfterSignInPath(redirectUrl)}
            signUpFallbackRedirectUrl="/shows"
            appearance={{
              elements: {
                rootBox: "contents",
                cardBox: "contents",
                card: "col-span-2 pb-0 lg:pb-0",
                footer: "contents",
                footerAction:
                  "order-1 m-0 justify-self-start py-5 pr-3 pl-6 lg:pl-8",
                footerActionText: "hidden",
                footerActionLink: "text-body-s sm:text-body-m",
                footerItem: "order-3 col-span-2",
                // Replaced by our link, which is there from the first step.
                formFieldAction__password: "hidden",
              },
            }}
          />
          <Link
            href={{
              pathname: "/forgot-password",
              query: redirectUrl ? { redirect_url: returnPath } : {},
            }}
            className="order-2 py-5 pr-6 text-body-s text-fg-secondary hover:text-fg sm:text-body-m lg:pr-8"
          >
            Forgot password?
          </Link>
        </div>
      </AuthPanel>
    </>
  );
}
