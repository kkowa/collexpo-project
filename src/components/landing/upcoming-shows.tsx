import Link from "next/link";
import type { Show } from "@/types";
import { ShowSummary } from "@/components/shows/show-summary";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function UpcomingShows({ shows }: { shows: Show[] }) {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-6 lg:py-25">
      <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="type-heading text-h1 lg:text-display-l">
          Upcoming shows
        </h2>
        <ButtonLink href="/shows" variant="secondary" size="sm">
          All shows →
        </ButtonLink>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shows.map((show) => (
          <li key={show.slug}>
            <Link
              href="/shows"
              className="block h-full rounded-lg ring-line-input transition hover:-translate-y-1 hover:ring-2 motion-reduce:hover:translate-y-0"
            >
              <Card accent="keyline" fill>
                <ShowSummary show={show} />
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
