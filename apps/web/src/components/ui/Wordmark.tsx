/** Typographic wordmark: a ring with an inclined orbit, then the name in spaced mono. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={['inline-flex items-center gap-3 text-bone', className].filter(Boolean).join(' ')}
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-6" fill="none" strokeWidth="1.25">
        <circle cx="16" cy="16" r="8.5" stroke="currentColor" />
        <ellipse
          cx="16"
          cy="16"
          rx="14.5"
          ry="4.5"
          transform="rotate(-18 16 16)"
          className="stroke-solar"
        />
      </svg>
      <span className="font-mono text-eyebrow tracking-wordmark uppercase">Veyra Orbital</span>
    </span>
  );
}
