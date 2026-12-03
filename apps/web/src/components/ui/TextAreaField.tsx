import { type Ref, type TextareaHTMLAttributes, useId } from 'react';
import { FieldMessage } from './FieldMessage';
import { inputClass, labelClass } from './fieldStyles';

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  optional?: boolean;
  ref?: Ref<HTMLTextAreaElement> | undefined;
}

/** A labelled multi-line input with the same look as TextField. */
export function TextAreaField({
  label,
  hint,
  error,
  optional = false,
  className,
  ref,
  rows = 3,
  ...rest
}: TextAreaFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const hasMessage = Boolean(error ?? hint);

  return (
    <div className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={labelClass}>
        <span>{label}</span>
        {optional && <span className="eyebrow text-haze">Optional</span>}
      </label>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        className={`${inputClass} resize-y py-3`}
        {...rest}
      />
      <FieldMessage id={messageId} error={error} hint={hint} reserve />
    </div>
  );
}
