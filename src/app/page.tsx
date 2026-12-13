import { HowItWorks } from "@/components/landing/how-it-works";
import { Hero } from "@/components/landing/hero";
import { PitchBanner } from "@/components/landing/pitch-banner";
import { StatsStrip } from "@/components/landing/stats-strip";
import { UpcomingShows } from "@/components/landing/upcoming-shows";
import { VendorFaq } from "@/components/landing/vendor-faq";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getShows } from "@/lib/data";

export default async function LandingPage() {
  const shows = await getShows();

  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <StatsStrip />
        <UpcomingShows shows={shows.slice(0, 4)} />
        <PitchBanner />
        <HowItWorks />
        <VendorFaq />
      </main>
      <SiteFooter />
    </>
  );
}
