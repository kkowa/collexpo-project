import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { HoldTimer } from "@/components/payment/hold-timer";
import { OrderSummary } from "@/components/payment/order-summary";
import { PaymentForm } from "@/components/payment/payment-form";
import { BackLink } from "@/components/ui/back-link";
import { requireSignIn } from "@/lib/auth";
import { getApplication, getFloorPlan, getShow } from "@/lib/data";
import { parseTableSelection } from "@/lib/table-selection";

export const metadata: Metadata = { title: "Payment" };

export default async function PaymentPage({
  params,
  searchParams,
}: PageProps<"/shows/[slug]/payment">) {
  await requireSignIn();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [show, application, rows] = await Promise.all([
    getShow(slug),
    getApplication(slug),
    getFloorPlan(slug),
  ]);

  if (!show) notFound();
  if (application?.status !== "approved") redirect(`/shows/${slug}/status`);

  const { available, taken } = parseTableSelection(
    query.tables,
    rows,
    application.tableCount,
  );
  const floorPlanHref = `/shows/${slug}/tables`;

  // A table was booked in the meantime: the floor plan explains which one.
  if (taken.length > 0) {
    const ids = [...available, ...taken].map((table) => table.id).join(",");
    redirect(`${floorPlanHref}?tables=${ids}`);
  }
  if (available.length === 0) redirect(floorPlanHref);

  const total = available.reduce(
    (sum, table) => sum + show.prices[table.type],
    0,
  );
  const selection = available.map((table) => table.id).join(",");

  return (
    <main className="mx-auto w-full max-w-[1040px] flex-1 px-6 pt-8 pb-22 lg:pt-15">
      <BackLink href={`${floorPlanHref}?tables=${selection}`}>
        Back to floor plan
      </BackLink>
      <div className="mt-5 mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="type-heading text-h1 lg:text-display-l">
          Lock in your spot
        </h1>
        <HoldTimer floorPlanHref={floorPlanHref} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[565fr_403fr]">
        <PaymentForm total={total} />
        <OrderSummary show={show} tables={available} total={total} />
      </div>
    </main>
  );
}
