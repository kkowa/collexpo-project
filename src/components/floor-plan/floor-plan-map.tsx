import type { FloorRow, FloorTable, TableType } from "@/types";
import { TABLE_TYPE_LABELS } from "@/lib/format";
import { Card } from "@/components/ui/card";

const TYPE_STYLES: Record<TableType, string> = {
  standard: "w-12.5 bg-fg",
  premium: "w-15.5 bg-info",
  double: "w-26 bg-pink",
};

interface FloorPlanMapProps {
  rows: FloorRow[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

function TableButton({
  table,
  selected,
  onToggle,
}: {
  table: FloorTable;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  const [width, colour] = TYPE_STYLES[table.type].split(" ");
  const state = table.taken
    ? "bg-line text-fg-tertiary"
    : selected
      ? "bg-highlight text-page ring-2 ring-fg ring-offset-2 ring-offset-surface"
      : `${colour} text-page hover:brightness-80`;

  return (
    <button
      type="button"
      disabled={table.taken}
      aria-pressed={selected}
      aria-label={`${table.id}, ${TABLE_TYPE_LABELS[table.type]}${table.taken ? ", taken" : ""}`}
      onClick={() => onToggle(table.id)}
      className={`type-label h-12 shrink-0 rounded-sm text-label-s transition ${width} ${state}`}
    >
      {selected && <span className="sm:hidden">✓ </span>}
      {table.id}
    </button>
  );
}

function Landmark({ children }: { children: string }) {
  return (
    <div className="type-label grid h-11 place-items-center rounded-sm border border-line-input px-4 text-label-m text-fg-secondary">
      {children}
    </div>
  );
}

export function FloorPlanMap({
  rows,
  selectedIds,
  onToggle,
}: FloorPlanMapProps) {
  const renderTables = (tables: FloorTable[]) => (
    <div className="flex gap-1.5">
      {tables.map((table) => (
        <TableButton
          key={table.id}
          table={table}
          selected={selectedIds.includes(table.id)}
          onToggle={onToggle}
        />
      ))}
    </div>
  );

  return (
    <Card accent="keyline" className="">
      <div
        role="region"
        aria-label="Floor plan"
        tabIndex={0}
        className="overflow-x-auto p-6 [scrollbar-width:thin]"
      >
        <div className="w-max">
          <div className="mb-4 grid grid-cols-[1fr_180px] gap-3">
            <div className="type-label grid h-11 place-items-center border border-line text-label-l text-fg-secondary">
              Main stage & tournaments
            </div>
            <Landmark>Grading desk</Landmark>
          </div>
          <div className="space-y-6">
            {rows.map((row) => (
              <div
                key={row.label}
                role="group"
                aria-label={`Row ${row.label}`}
                className="flex items-center"
              >
                <span
                  aria-hidden
                  className="type-heading w-9 shrink-0 pl-2 text-h3 text-fg-secondary"
                >
                  {row.label}
                </span>
                {renderTables(row.left)}
                <span aria-hidden className="w-15 shrink-0" />
                {renderTables(row.right)}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <Landmark>Entrance ↓</Landmark>
            <Landmark>Food & seating</Landmark>
          </div>
        </div>
      </div>
      <p className="border-t border-line px-6 py-3 text-body-s text-fg-secondary">
        Tables are 1.8m × 0.75m. Scroll sideways on smaller screens.
      </p>
    </Card>
  );
}
