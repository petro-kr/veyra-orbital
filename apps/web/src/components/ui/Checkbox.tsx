import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from 'react';
import { FieldMessage } from './FieldMessage';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  children: ReactNode;
  error?: string | undefined;
  ref?: Ref<HTMLInputElement> | undefined;
}

/** A native checkbox restyled in place, so keyboard and form behaviour stay native. */
export function Checkbox({ children, error, className, ref, ...rest }: CheckboxProps) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3.5">
        <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? messageId : undefined}
            className="peer size-5 cursor-pointer appearance-none rounded-sm border border-mist/50 bg-void transition-colors duration-(--duration-ui) checked:border-solar checked:bg-solar aria-invalid:border-danger"
            {...rest}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute size-3.5 text-void opacity-0 peer-checked:opacity-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 8.5 6.5 12 13 4.5" />
          </svg>
        </span>
        <span className="text-ui text-mist">{children}</span>
      </label>
      <FieldMessage id={messageId} error={error} />
    </div>
  );
}
