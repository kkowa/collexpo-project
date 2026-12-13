import type { FloorTable, Show } from "@/types";
import { formatPrice, formatShowDates, gstIncluded, TABLE_TYPE_LABELS } from "@/lib/format";
import { Card } from "@/components/ui/card";

interface OrderSummaryProps {
  show: Show;
  tables: FloorTable[];
  total: number;
}

export function OrderSummary({ show, tables, total }: OrderSummaryProps) {
  return (
    <Card accent="keyline" className="p-6 pb-4">
      <h2 className="type-heading text-h1">{show.name}</h2>
      <p className="type-heading mt-2 text-h4 text-fg-secondary">
        {formatShowDates(show)}
      </p>
      <dl className="mt-4 space-y-3 border-t border-line pt-3">
        {tables.map((table) => (
          <div key={table.id} className="flex justify-between gap-4">
            <dt className="text-body-s">
              <strong className="font-semibold">{table.id}</strong> ·{" "}
              {TABLE_TYPE_LABELS[table.type]}
            </dt>
            <dd>{formatPrice(show.prices[table.type])}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 text-body-s text-fg-secondary">
          <dt>Includes GST</dt>
          <dd>{formatPrice(gstIncluded(total))}</dd>
        </div>
        <div className="type-heading flex justify-between gap-4 border-t border-line pt-3 text-h2">
          <dt>Total</dt>
          <dd className="text-highlight">{formatPrice(total)}</dd>
        </div>
      </dl>
    </Card>
  );
}
