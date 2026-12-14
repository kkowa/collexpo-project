import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-header";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getApplicationCountsByShow } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { getShows } from "@/lib/data";
import { formatPrice, formatShowDates } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shows",
  robots: { index: false },
};

export default async function ShowsAdminPage() {
  await requireAdmin();
  const [shows, applicationCounts] = await Promise.all([
    getShows(),
    getApplicationCountsByShow(),
  ]);

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[1000px] flex-1 px-6 pt-10 pb-20 lg:pt-15">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="type-heading text-h1 lg:text-display-l">Shows</h1>
            <p className="mt-2 text-body-s text-fg-secondary">
              Changes show on the site straight away.
            </p>
          </div>
          <ButtonLink href="/admin/shows/new" size="sm">
            New show
          </ButtonLink>
        </div>
        {shows.length === 0 ? (
          <p className="mt-8 text-body-l">No shows yet.</p>
        ) : (
          <ul className="mt-8 space-y-4">
            {shows.map((show) => {
              const applications = applicationCounts.get(show.slug) ?? 0;
              return (
                <li key={show.slug}>
                  <Card className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="type-heading text-h2 break-words">
                          {show.name}
                        </h2>
                        <p className="mt-1 text-body-s break-words text-fg-secondary">
                          {formatShowDates(show)} · {show.venue}
                        </p>
                      </div>
                      <span
                        className={`type-label inline-block shrink-0 rounded-sm border px-1.5 py-1 text-label-s whitespace-nowrap ${
                          show.applicationsOpen
                            ? "border-pink bg-pink text-page"
                            : "border-line-input text-fg-secondary"
                        }`}
                      >
                        {show.applicationsOpen
                          ? "Applications open"
                          : "Applications closed"}
                      </span>
                    </div>
                    <p className="mt-3 text-body-s">
                      Standard {formatPrice(show.prices.standard)} · Premium{" "}
                      {formatPrice(show.prices.premium)} · Double{" "}
                      {formatPrice(show.prices.double)}
                    </p>
                    <p className="mt-1 text-body-s text-fg-secondary">
                      {applications}{" "}
                      {applications === 1 ? "application" : "applications"}
                      {show.note && ` · ${show.note}`}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <ButtonLink
                        href={`/admin/shows/${show.slug}`}
                        variant="secondary"
                        size="sm"
                      >
                        Edit
                      </ButtonLink>
                      <ButtonLink
                        href={`/admin?show=${show.slug}`}
                        variant="secondary"
                        size="sm"
                      >
                        Applications
                      </ButtonLink>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
