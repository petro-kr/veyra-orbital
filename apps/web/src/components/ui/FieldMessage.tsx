/**
 * The line under a field: an error in `danger` when there is one, otherwise the hint.
 * With `reserve`, an empty line keeps its height, so an error that appears or
 * clears on blur never shifts the button the pointer is pressing.
 */
export function FieldMessage({
  id,
  error,
  hint,
  reserve = false,
}: {
  id: string;
  error?: string | undefined;
  hint?: string | undefined;
  reserve?: boolean;
}) {
  if (error) {
    return (
      <p id={id} className="flex min-h-5 items-center gap-2 text-small text-danger">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="min-h-5 text-small text-haze">
        {hint}
      </p>
    );
  }
  return reserve ? <p aria-hidden="true" className="min-h-5" /> : null;
}
