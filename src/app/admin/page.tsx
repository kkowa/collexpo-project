import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-header";
import { ApplicationReviewCard } from "@/components/admin/application-review-card";
import { FilterLinks } from "@/components/admin/filter-links";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ButtonLink } from "@/components/ui/button";
import { getApplicationsToReview, getStatusCounts } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { getShows } from "@/lib/data";
import type { ApplicationStatus } from "@/types";

export const metadata: Metadata = {
  title: "Applications",
  robots: { index: false },
};

const STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: "in-review", label: "To review" },
  { value: "waitlist", label: "Waitlist" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
];

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const [query, shows] = await Promise.all([searchParams, getShows()]);

  // Anything unexpected in the URL falls back to the default view.
  const { value: status } =
    STATUSES.find(({ value }) => value === query.status) ?? STATUSES[0];
  const show = shows.find(({ slug }) => slug === query.show)?.slug;
  const page = /^[1-9]\d{0,4}$/.test(String(query.page))
    ? Number(query.page)
    : 1;

  const [counts, { items, hasNextPage }] = await Promise.all([
    getStatusCounts(show),
    getApplicationsToReview({ status, showSlug: show, page }),
  ]);

  const link = (next: { status?: string; show?: string; page?: number }) => ({
    pathname: "/admin",
    query: Object.fromEntries(
      Object.entries({ status, show, ...next }).filter(([, value]) => value),
    ),
  });

  return (
    <>
      <AdminHeader>
        <SignOutButton redirectUrl="/admin/sign-in" />
      </AdminHeader>
      <main className="mx-auto w-full max-w-[1000px] flex-1 px-6 pt-10 pb-20 lg:pt-15">
        <h1 className="type-heading text-h1 lg:text-display-l">Applications</h1>
        <p className="mt-2 text-body-s text-fg-secondary">
          Signed in as {admin.primaryEmailAddress?.emailAddress}. Vendors see
          decisions in their account straight away.
        </p>
        <div className="mt-6 space-y-3">
          <FilterLinks
            label="Status"
            items={STATUSES.map(({ value, label }) => ({
              label: `${label} (${counts[value]})`,
              href: link({ status: value }),
              current: value === status,
            }))}
          />
          <FilterLinks
            label="Show"
            items={[
              {
                label: "All shows",
                href: link({ show: undefined }),
                current: !show,
              },
              ...shows.map(({ slug, region }) => ({
                label: region,
                href: link({ show: slug }),
                current: slug === show,
              })),
            ]}
          />
        </div>
        {items.length === 0 ? (
          <p className="mt-8 text-body-l">Nothing here.</p>
        ) : (
          <ul className="mt-8 space-y-4">
            {items.map((item) => (
              <li key={item.application.id}>
                <ApplicationReviewCard {...item} />
              </li>
            ))}
          </ul>
        )}
        {(page > 1 || hasNextPage) && (
          <div className="mt-6 flex gap-3">
            {page > 1 && (
              <ButtonLink
                href={link({ page: page - 1 })}
                variant="secondary"
                size="sm"
              >
                ← Previous
              </ButtonLink>
            )}
            {hasNextPage && (
              <ButtonLink
                href={link({ page: page + 1 })}
                variant="secondary"
                size="sm"
              >
                Next →
              </ButtonLink>
            )}
          </div>
        )}
      </main>
    </>
  );
}
