import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { ShowCard } from "@/components/shows/show-card";
import { getApplications, getShows } from "@/lib/data";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "2027 shows" };

export default async function ShowsPage() {
  const [shows, session] = await Promise.all([getShows(), getSession()]);
  const applications = session ? await getApplications() : [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pt-10 pb-20 lg:pt-18">
        <h1 className="type-heading text-display-l lg:text-display-xl">
          2027 shows
        </h1>
        <p className="mt-3 max-w-[650px] text-body-l">
          Apply for any show that&apos;s open. Returning vendors get first
          access, then remaining tables open to everyone. Once you&apos;re
          approved, the floor plan unlocks.
        </p>
        <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shows.map((show) => (
            <li key={show.slug}>
              <ShowCard
                show={show}
                signedIn={session !== null}
                application={applications.find(
                  (application) => application.showSlug === show.slug,
                )}
              />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
