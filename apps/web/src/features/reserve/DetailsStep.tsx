import { type ReservationDraft } from '@veyra/shared';
import { useFormContext } from 'react-hook-form';
import { TextAreaField } from '@/components/ui/TextAreaField';
import { TextField } from '@/components/ui/TextField';

/** Step 3: who to contact. Only the lead guest; companions are added by the advisor. */
export function DetailsStep() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ReservationDraft>();
  const contact = errors.contact;

  return (
    <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
      <TextField
        label="First name"
        autoComplete="given-name"
        error={contact?.firstName?.message}
        {...register('contact.firstName')}
      />
      <TextField
        label="Last name"
        autoComplete="family-name"
        error={contact?.lastName?.message}
        {...register('contact.lastName')}
      />
      <TextField
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        error={contact?.email?.message}
        className="sm:col-span-2"
        {...register('contact.email')}
      />
      <TextField
        label="Phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        optional
        hint="With country code. An advisor calls only if you prefer it."
        error={contact?.phone?.message}
        className="sm:col-span-2"
        {...register('contact.phone')}
      />
      <TextAreaField
        label="Anything we should know?"
        optional
        hint="Dietary needs, a date that matters, questions for the advisor."
        error={errors.notes?.message}
        className="sm:col-span-2"
        {...register('notes')}
      />
    </div>
  );
}
