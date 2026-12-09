"use client";

import { useState, useTransition } from "react";
import type { FloorRow, Show } from "@/types";
import { holdTables } from "@/lib/actions";
import { formatPrice, formatShowDates, pluralTables, TABLE_TYPE_LABELS } from "@/lib/format";
import { BackLink } from "@/components/ui/back-link";
import { BlockingDialog } from "@/components/ui/blocking-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FloorPlanLegend } from "./floor-plan-legend";
import { FloorPlanMap } from "./floor-plan-map";
import { useShowLoading } from "@/lib/loading";

interface TablePickerProps {
  show: Show;
  rows: FloorRow[];
  /** How many tables the vendor is approved for. */
  limit: number;
  initialIds: string[];
  /** A table someone else booked while this vendor was choosing. */
  conflictId?: string;
}

export function TablePicker({
  show,
  rows,
  limit,
  initialIds,
  conflictId,
}: TablePickerProps) {
  const [selectedIds, setSelectedIds] = useState(initialIds);
  const [conflict, setConflict] = useState(conflictId);
  const [limitHit, setLimitHit] = useState(false);
  const [pending, startTransition] = useTransition();
  useShowLoading(pending);

  const tables = rows.flatMap((row) => [...row.left, ...row.right]);
  const selected = tables.filter((table) => selectedIds.includes(table.id));
  const total = selected.reduce(
    (sum, table) => sum + show.prices[table.type],
    0,
  );

  function toggle(id: string) {
    const removing = selectedIds.includes(id);
    const full = !removing && selectedIds.length >= limit;
    setLimitHit(full);
    if (full) return;
    setSelectedIds(
      removing
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id],
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1300px] flex-1 px-6 pt-8 pb-20 lg:pt-11">
      <BackLink href="/shows">All shows</BackLink>
      <div className="mt-4 mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="type-heading text-h1 lg:text-display-l">
            Pick your tables
          </h1>
          <p className="type-label mt-1 text-label-l text-fg-secondary">
            {show.name} · {formatShowDates(show)} · {show.venue}
          </p>
        </div>
        <FloorPlanLegend />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_392px]">
        <FloorPlanMap
          rows={rows}
          selectedIds={selectedIds}
          onToggle={toggle}
        />
        <Card>
          <h2 className="type-heading text-h2">Your tables</h2>
          <p className="mt-3 text-fg-secondary">
            We&apos;ll hold your tables for 10 minutes once you continue to
            payment.
          </p>
          {selected.length === 0 ? (
            <p className="mt-4 text-fg-secondary">
              Tap tables on the plan to add them. You&apos;re approved for up to{" "}
              {pluralTables(limit)}.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {selected.map((table) => (
                <li
                  key={table.id}
                  className="flex items-center gap-4 rounded-md bg-page py-3 pr-2 pl-3"
                >
                  <span className="type-heading w-9 text-h2 text-highlight">
                    {table.id}
                  </span>
                  <span className="flex-1 text-body-s">
                    {TABLE_TYPE_LABELS[table.type]}
                  </span>
                  <span className="font-semibold">
                    {formatPrice(show.prices[table.type])}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${table.id}`}
                    onClick={() => toggle(table.id)}
                    className="grid size-11 place-items-center text-fg-secondary hover:text-fg"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="type-heading mt-4 mb-4 flex justify-between border-t border-line pt-4 text-h2">
            <span>Total</span>
            <span aria-live="polite">{formatPrice(total)}</span>
          </div>
          <Button
            fullWidth
            disabled={selected.length === 0 || pending}
            onClick={() =>
              startTransition(() =>
                holdTables(
                  show.slug,
                  selected.map((table) => table.id),
                ),
              )
            }
          >
            Continue to payment →
          </Button>
          <p
            role="status"
            className={`mt-4 text-body-s ${limitHit ? "text-highlight" : "text-fg-secondary"}`}
          >
            {limitHit
              ? `You're approved for up to ${pluralTables(limit)}. Remove one to pick another.`
              : selected.length === 0 &&
                `Tap up to ${pluralTables(limit)} on the plan to continue.`}
          </p>
        </Card>
      </div>

      {conflict && (
        <BlockingDialog
          title="Table no longer available"
          body={`${conflict} was booked while you were choosing. Choose another table to continue to payment.`}
          action={
            <Button onClick={() => setConflict(undefined)}>
              Pick another table
            </Button>
          }
        />
      )}
    </main>
  );
}
