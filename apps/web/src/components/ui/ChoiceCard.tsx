import { type InputHTMLAttributes, type ReactNode, type Ref } from 'react';

interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode;
  ref?: Ref<HTMLInputElement> | undefined;
}

/**
 * One option of a radio group, drawn as a card. The native radio stays in the
 * DOM (visually hidden), so arrow keys move between options as users expect.
 */
export function ChoiceCard({ children, className, ref, disabled, ...rest }: ChoiceCardProps) {
  return (
    <label
      className={[
        'group relative flex min-h-11 rounded-md border hairline bg-void/50 transition-[border-color,background-color,box-shadow] duration-(--duration-ui) ease-out-quart',
        'has-checked:border-solar/70 has-checked:bg-deep has-checked:shadow-glow-solar has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-solar',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-mist/40',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input ref={ref} type="radio" disabled={disabled} className="sr-only" {...rest} />
      {children}
    </label>
  );
}
