/** The CTA arrow; slides a little on hover of the parent `group`. Pass `back` to point left. */
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={[
        'size-3.5 transition-transform duration-(--duration-ui) ease-out-quart',
        back ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5',
      ].join(' ')}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}
