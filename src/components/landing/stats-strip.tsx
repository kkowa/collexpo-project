const STATS = [
  { value: "12 shows", label: "In 2027. One every month." },
  { value: "150 vendors", label: "At our last show" },
  { value: "From $200", label: "Per table", highlight: true },
];

export function StatsStrip() {
  return (
    <section aria-label="Collexpo in numbers" className="bg-surface">
      <dl className="mx-auto grid max-w-[1200px] gap-8 px-6 py-9 md:grid-cols-3">
        {STATS.map(({ value, label, highlight }) => (
          <div key={value} className="flex flex-col-reverse justify-end">
            <dt className="type-label mt-1.5 text-label-s text-fg-secondary">
              {label}
            </dt>
            <dd
              className={`type-heading text-display-l md:max-lg:text-[2.75rem] ${highlight ? "text-highlight" : ""}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
