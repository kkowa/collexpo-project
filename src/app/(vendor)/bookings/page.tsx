import type { Metadata } from "next";
import { BookingRow } from "@/components/bookings/booking-row";
import { VendorProfileCard } from "@/components/bookings/vendor-profile-card";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { requireSignIn } from "@/lib/auth";
import { getApplications, getShows, getVendorProfile } from "@/lib/data";

export const metadata: Metadata = { title: "My bookings" };

export default async function BookingsPage() {
  await requireSignIn();
  const [vendor, shows, applications] = await Promise.all([
    getVendorProfile(),
    getShows(),
    getApplications(),
  ]);

  return (
    <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 pt-10 pb-22 lg:pt-18">
      <h1 className="type-heading text-display-l lg:text-display-xl">
        My bookings
      </h1>
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        {applications.length === 0 && (
          <Card>
            <h2 className="type-heading text-h2">No applications yet</h2>
            <p className="mt-2 mb-5">
              Apply for a show and you can follow its progress here.
            </p>
            <ButtonLink href="/shows" size="sm">
              See shows
            </ButtonLink>
          </Card>
        )}
        <ul className="space-y-3 empty:hidden">
          {applications.map((application) => {
            const show = shows.find(({ slug }) => slug === application.showSlug);
            return (
              show && (
                <li key={show.slug}>
                  <BookingRow show={show} application={application} />
                </li>
              )
            );
          })}
        </ul>
        <VendorProfileCard vendor={vendor} />
      </div>
    </main>
  );
}
