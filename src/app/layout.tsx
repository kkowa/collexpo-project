import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { NavigationEnd } from "@/components/layout/navigation-end";
import { clerkAppearance, clerkLocalization } from "@/lib/clerk-appearance";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: "italic",
});

export const metadata: Metadata = {
  title: {
    default: "Collexpo | Australia's home of trading card shows",
    template: "%s | Collexpo",
  },
  description:
    "Apply for a vendor table at Collexpo trading card shows, then pick your spot from the floor plan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-AU"
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-body-m">
        <ClerkProvider
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          afterSignOutUrl="/"
          appearance={clerkAppearance}
          localization={clerkLocalization}
        >
          {children}
          <Suspense>
            <NavigationEnd />
          </Suspense>
        </ClerkProvider>
      </body>
    </html>
  );
}
