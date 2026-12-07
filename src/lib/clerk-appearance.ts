import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type ClerkProps = ComponentProps<typeof ClerkProvider>;

/** Styles Clerk's forms with the tokens in globals.css. */
export const clerkAppearance: ClerkProps["appearance"] = {
  cssLayerName: "clerk",
  // Clerk derives shades from these, so they must be plain colour values.
  variables: {
    colorPrimary: "#d6005a",
    colorPrimaryForeground: "#ffffff",
    colorBackground: "#141414",
    colorForeground: "#ffffff",
    colorMutedForeground: "#a3a3a3",
    colorNeutral: "#ffffff",
    colorInput: "#000000",
    colorInputForeground: "#ffffff",
    colorDanger: "#ff6b8f",
    borderRadius: "6px",
    fontFamily: "var(--font-barlow)",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none rounded-lg border-0 shadow-none",
    card: "rounded-none border-0 bg-surface p-6 shadow-none lg:p-8",
    headerTitle: "type-heading text-left text-h1",
    headerSubtitle: "text-left text-body-m",
    socialButtonsBlockButton:
      "h-12 border-0 bg-fg text-neutral-600 hover:bg-neutral-200",
    socialButtonsBlockButtonText: "text-body-m font-semibold",
    formFieldLabel: "type-label text-label-s font-bold text-fg-secondary",
    formFieldInput:
      "h-12 border border-line-input bg-page px-4 text-body-m shadow-none",
    formButtonPrimary:
      "type-label h-12 bg-cta text-label-l shadow-none hover:bg-cta-hover",
    footer: "bg-surface",
    footerActionLink: "text-info underline hover:text-fg",
  },
};

export const clerkLocalization: ClerkProps["localization"] = {
  signIn: {
    start: {
      title: "Sign in",
      subtitle: "",
      actionText: "",
      actionLink: "New here? Create an account",
    },
  },
  signUp: { start: { title: "Create account", subtitle: "" } },
};
