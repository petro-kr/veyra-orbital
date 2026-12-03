interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** A pill of mutually exclusive toggle buttons (one is always pressed). */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={['inline-flex rounded-pill border hairline', className].filter(Boolean).join(' ')}
    >
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => {
              onChange(option.value);
            }}
            className="inline-flex min-h-11 items-center rounded-pill px-4 text-small text-mist transition-colors duration-(--duration-ui) ease-out-quart hover:text-bone aria-pressed:bg-bone/10 aria-pressed:text-bone"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
