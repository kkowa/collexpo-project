const ITEMS = [
  ["Standard", "bg-fg"],
  ["Premium end-cap", "bg-info"],
  ["Double booth", "bg-pink"],
  ["Your pick", "bg-highlight"],
  ["Taken", "bg-line"],
] as const;

export function FloorPlanLegend() {
  return (
    <ul
      aria-label="Table colours"
      className="flex flex-wrap gap-x-4 gap-y-2 text-body-s"
    >
      {ITEMS.map(([label, swatch]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden className={`size-4 rounded-sm ${swatch}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
