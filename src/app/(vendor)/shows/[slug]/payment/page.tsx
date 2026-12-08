import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { HoldTimer } from "@/components/payment/hold-timer";
import { OrderSummary } from "@/components/payment/order-summary";
import { PaymentForm } from "@/components/payment/payment-form";
import { BackLink } from "@/components/ui/back-link";
import { requireSignIn } from "@/lib/auth";
import { getApplication, getHold, getShow } from "@/lib/data";

export const metadata: Metadata = { title: "Payment" };

export default async function PaymentPage({
  params,
}: PageProps<"/shows/[slug]/payment">) {
  await requireSignIn();
  const { slug } = await params;
  const [show, application, hold] = await Promise.all([
    getShow(slug),
    getApplication(slug),
    getHold(slug),
  ]);

  if (!show) notFound();
  if (application?.status !== "approved") redirect(`/shows/${slug}/status`);

  const floorPlanHref = `/shows/${slug}/tables`;
  if (!hold) redirect(floorPlanHref);

  const total = hold.tables.reduce(
    (sum, table) => sum + show.prices[table.type],
    0,
  );

  return (
    <main className="mx-auto w-full max-w-[1040px] flex-1 px-6 pt-8 pb-22 lg:pt-15">
      <BackLink href={floorPlanHref}>Back to floor plan</BackLink>
      <div className="mt-5 mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="type-heading text-h1 lg:text-display-l">
          Lock in your spot
        </h1>
        <HoldTimer
          initialSeconds={hold.secondsLeft}
          floorPlanHref={floorPlanHref}
        />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[565fr_403fr]">
        <PaymentForm total={total} />
        <OrderSummary show={show} tables={hold.tables} total={total} />
      </div>
    </main>
  );
}
