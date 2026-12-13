import type { Show } from "@/types";
import { formatPrice, formatShowDates } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Sticker } from "@/components/ui/sticker";

export function ShowPriceCard({ show }: { show: Show }) {
  const prices = [
    ["Standard table", show.prices.standard],
    ["Premium end-cap", show.prices.premium],
    ["Double booth", show.prices.double],
  ] as const;

  return (
    <Card accent="keyline">
      <Sticker>{show.region}</Sticker>
      <h2 className="type-heading mt-4 text-h1">{show.name}</h2>
      <p className="type-heading mt-3 text-h4">{formatShowDates(show)}</p>
      <p className="mt-3 text-fg-secondary">{show.venue}</p>
      <dl className="mt-4 space-y-1.5 border-t border-line pt-4">
        {prices.map(([label, price]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="font-semibold">{formatPrice(price)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-body-s text-fg-secondary">
        No payment now. You only pay once you&apos;re approved and have picked
        your tables.
      </p>
    </Card>
  );
}
