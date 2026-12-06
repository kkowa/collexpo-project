interface ChipGroupProps<T extends string> {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  /** Allow more than one choice (checkboxes instead of radio buttons). */
  multiple?: boolean;
}

export function ChipGroup<T extends string>({
  legend,
  name,
  options,
  selected,
  onChange,
  multiple = false,
}: ChipGroupProps<T>) {
  function toggle(value: T) {
    if (!multiple) return onChange([value]);
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  }

  return (
    <fieldset>
      <legend className="type-label mb-2 text-label-s font-bold text-fg-secondary">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label }) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={value}
              checked={selected.includes(value)}
              onChange={() => toggle(value)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className="flex min-h-10 items-center rounded-md border border-line-input bg-page px-3 font-semibold transition-colors peer-checked:border-info peer-checked:bg-info peer-checked:text-page peer-hover:border-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-highlight">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
