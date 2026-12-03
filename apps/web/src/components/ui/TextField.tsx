import { type InputHTMLAttributes, type Ref, useId } from 'react';
import { FieldMessage } from './FieldMessage';
import { inputClass, labelClass } from './fieldStyles';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  /** Shows “Optional” next to the label instead of marking required fields. */
  optional?: boolean;
  ref?: Ref<HTMLInputElement> | undefined;
}

/** A labelled single-line input. Works with React Hook Form’s `register()` spread. */
export function TextField({
  label,
  hint,
  error,
  optional = false,
  className,
  ref,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const hasMessage = Boolean(error ?? hint);

  return (
    <div className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={labelClass}>
        <span>{label}</span>
        {optional && <span className="eyebrow text-haze">Optional</span>}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        className={`${inputClass} min-h-12`}
        {...rest}
      />
      <FieldMessage id={messageId} error={error} hint={hint} reserve />
    </div>
  );
}
