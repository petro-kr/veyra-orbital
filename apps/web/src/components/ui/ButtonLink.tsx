import { type AnchorHTMLAttributes, type ReactNode } from 'react';
import { Arrow } from './Arrow';
import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonStyles';

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Adds the arrow that slides on hover. */
  arrow?: boolean;
  children: ReactNode;
}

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
    <a className={buttonClass(variant, size, className)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </a>
  );
}
