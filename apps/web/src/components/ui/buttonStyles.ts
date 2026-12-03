export type ButtonVariant = 'primary' | 'ghost';
export type ButtonSize = 'md' | 'sm';

const base =
  'group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-pill font-sans font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity] duration-(--duration-ui) ease-out-quart disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-solar text-void shadow-glow-solar hover:bg-solar-soft focus-visible:outline-offset-4',
  ghost: 'border hairline text-bone hover:border-mist/60 hover:bg-bone/5',
};

const sizes: Record<ButtonSize, string> = {
  md: 'px-6 text-ui md:min-h-13 md:px-7',
  sm: 'px-5 text-small',
};

/** Shared by ButtonLink (navigation) and Button (actions), so both look identical. */
export function buttonClass(variant: ButtonVariant, size: ButtonSize, extra?: string): string {
  return [base, variants[variant], sizes[size], extra].filter(Boolean).join(' ');
}
