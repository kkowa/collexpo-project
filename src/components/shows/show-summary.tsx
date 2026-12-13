import type { Show, ShowStatus } from "@/types";
import { formatPrice, formatShowDates } from "@/lib/format";
import { StatusBadge } from "@/components/ui/status-badge";
import { Sticker } from "@/components/ui/sticker";

export function ShowSummary({
  show,
  status,
}: {
  show: Show;
  status?: ShowStatus;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Sticker>{show.region}</Sticker>
        {status && <StatusBadge status={status} />}
      </div>
      <h3 className="type-heading mt-4 text-h1">{show.name}</h3>
      <p className="type-heading mt-1 text-h4">{formatShowDates(show)}</p>
      <p className="mt-2 text-fg-secondary">{show.venue}</p>
      <p className="mt-2 font-semibold">
        Tables from {formatPrice(Math.min(...Object.values(show.prices)))}
      </p>
    </>
  );
}
