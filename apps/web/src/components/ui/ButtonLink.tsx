import { type AnchorHTMLAttributes, type ReactNode } from 'react';

type Variant = 'primary' | 'ghost';
type Size = 'md' | 'sm';

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: Variant;
  size?: Size;
  /** Adds the arrow that slides on hover. */
  arrow?: boolean;
  children: ReactNode;
}

const base =
  'group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-pill font-sans font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-(--duration-ui) ease-out-quart';

const variants: Record<Variant, string> = {
  primary:
    'bg-solar text-void shadow-glow-solar hover:bg-solar-soft focus-visible:outline-offset-4',
  ghost: 'border hairline text-bone hover:border-mist/60 hover:bg-bone/5',
};

const sizes: Record<Size, string> = {
  md: 'px-6 text-ui md:min-h-13 md:px-7',
  sm: 'px-5 text-small',
};

/** A link styled as a button. The site navigates with anchors, so this is the default CTA. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  arrow = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a
      className={[base, variants[variant], sizes[size], className].filter(Boolean).join(' ')}
      {...rest}
    >
      <span>{children}</span>
      {arrow && (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3.5 transition-transform duration-(--duration-ui) ease-out-quart group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
        </svg>
      )}
    </a>
  );
}
