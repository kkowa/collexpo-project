import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BookingRow } from "@/components/bookings/booking-row";
import { VendorProfileCard } from "@/components/bookings/vendor-profile-card";
import { getApplications, getShows } from "@/lib/data";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "My bookings" };

export default async function BookingsPage() {
  const [session, shows, applications] = await Promise.all([
    getSession(),
    getShows(),
    getApplications(),
  ]);
  if (!session) redirect("/sign-in");

  return (
    <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 pt-10 pb-22 lg:pt-18">
      <h1 className="type-heading text-display-l lg:text-display-xl">
        My bookings
      </h1>
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-3">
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
        <VendorProfileCard vendor={session.vendor} />
      </div>
    </main>
  );
}
