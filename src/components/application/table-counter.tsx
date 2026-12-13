import { MAX_TABLES } from "@/lib/options";

const MIN = 1;

export function TableCounter({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const buttonClass =
    "grid h-full w-12 place-items-center text-h3 enabled:hover:text-highlight disabled:opacity-40";

  return (
    <div role="group" aria-labelledby="table-count-label">
      <p
        id="table-count-label"
        className="type-label mb-2 text-label-s font-bold text-fg-secondary"
      >
        How many tables?
      </p>
      <input type="hidden" name="tableCount" value={value} />
      <div className="type-heading inline-flex h-12.5 items-center rounded-md border border-line-input bg-page">
        <button
          type="button"
          aria-label="Remove a table"
          disabled={value <= MIN}
          onClick={() => onChange(value - 1)}
          className={buttonClass}
        >
          –
        </button>
        <output aria-live="polite" className="w-13 text-center text-h2">
          {value}
        </output>
        <button
          type="button"
          aria-label="Add a table"
          disabled={value >= MAX_TABLES}
          onClick={() => onChange(value + 1)}
          className={buttonClass}
        >
          +
        </button>
      </div>
    </div>
  );
}
