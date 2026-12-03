import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Arrow } from './Arrow';
import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonStyles';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** An arrow after the label, or before it pointing back. */
  arrow?: 'forward' | 'back';
  children: ReactNode;
}

/** An action button with the same look as ButtonLink. */
export function Button({
  variant = 'ghost',
  size = 'sm',
  arrow,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {arrow === 'back' && <Arrow back />}
      <span>{children}</span>
      {arrow === 'forward' && <Arrow />}
    </button>
  );
}
