import { ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/sticker";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-[-5%] bottom-8 -rotate-4 lg:bottom-15"
      >
        <div className="h-4 bg-cta lg:h-6.5" />
        <div className="mt-2 h-4 bg-info lg:mt-3 lg:h-6.5" />
        <div className="mt-2 h-1 bg-highlight lg:mt-3" />
      </div>
      <div className="relative mx-auto grid max-w-[1248px] gap-12 px-5 pt-8 pb-20 sm:px-6 lg:grid-cols-[1fr_490px] lg:gap-16 lg:pt-22 lg:pr-12 lg:pb-25">
        <div className="lg:pt-19">
          <Sticker>For vendors</Sticker>
          <h1 className="type-heading mt-7 max-w-[570px] text-display-l lg:text-display-xl">
            Australia&apos;s home of trading card shows
          </h1>
          <p className="mt-6 max-w-[510px] text-body-l">
            Hundreds of tables, thousands of collectors, one huge day out. Save
            your vendor profile once, apply for each show, and pick your table
            from the floor plan when you&apos;re approved.
          </p>
          <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:gap-3">
            <ButtonLink href="/shows">Apply for a table →</ButtonLink>
            <ButtonLink href="/shows" variant="secondary">
              See the shows
            </ButtonLink>
          </div>
        </div>
        {/* The design leaves this frame empty: it is the slot for a hero photo. */}
        <div
          aria-hidden
          className="aspect-[4/5] w-full -rotate-4 rounded-3xl border-[6px] border-fg bg-surface"
        />
      </div>
    </section>
  );
}
