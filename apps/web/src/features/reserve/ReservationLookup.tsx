import { zodResolver } from '@hookform/resolvers/zod';
import {
  CABINS,
  FLIGHT_SCHEDULE,
  flightCode,
  MISSIONS,
  type ReservationLookup as LookupInput,
  type ReservationLookupDraft,
  reservationLookupSchema,
} from '@veyra/shared';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { FormAlert } from './FormAlert';
import { formatStay, formatUsd } from './format';
import { useReservationLookup } from './useReservationLookup';

const STATUS_LABEL = {
  held: 'Held · waiting for your advisor’s call',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
} as const;

/**
 * “Already reserved?”: the reference from the confirmation plus the email
 * finds the reservation again. Same shared schema as the API route.
 */
export function ReservationLookup() {
  const { found, error, find } = useReservationLookup();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReservationLookupDraft, unknown, LookupInput>({
    resolver: zodResolver(reservationLookupSchema),
    defaultValues: { reference: '', email: '' },
    mode: 'onTouched',
  });

  const flight = FLIGHT_SCHEDULE.find((item) => item.id === found?.flightId);
  const mission = MISSIONS.find((item) => item.id === found?.tier);
  const cabin = CABINS.find((item) => item.id === mission?.cabin);

  return (
    <div className="flex flex-col gap-6 text-left">
      <form
        noValidate
        aria-label="Find a reservation"
        onSubmit={(event) => void handleSubmit(find)(event)}
        className="grid gap-x-5 gap-y-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-start"
      >
        <TextField
          label="Reference"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="VY-7K2QPD"
          error={errors.reference?.message}
          {...register('reference')}
        />
        <TextField
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        {/* Lines the button up with the inputs, under the label row. */}
        <div className="flex sm:pt-7">
          <Button type="submit" variant="ghost" size="md" disabled={isSubmitting}>
            {isSubmitting ? 'Looking…' : 'Find'}
          </Button>
        </div>
      </form>

      {error && (
        <FormAlert title="No reservation found.">
          <p className="text-small text-mist">{error.message}</p>
        </FormAlert>
      )}

      {found && (
        <dl
          role="status"
          className="grid gap-x-6 gap-y-3 rounded-md border hairline bg-void/60 p-5 sm:grid-cols-[10rem_1fr]"
        >
          <dt className="eyebrow text-haze">Reference</dt>
          <dd className="font-mono text-ui tracking-widest text-bone">{found.reference}</dd>
          <dt className="eyebrow text-haze">Flight</dt>
          <dd className="text-ui text-bone">
            {flightCode(found.flightId)}
            {flight && (
              <span className="text-mist"> · {formatStay(flight.departsOn, flight.returnsOn)}</span>
            )}
          </dd>
          <dt className="eyebrow text-haze">Mission</dt>
          <dd className="text-ui text-bone">
            {mission?.name} · {cabin?.name} cabin
            <span className="text-mist"> · {found.guests === 1 ? 'one guest' : 'two guests'}</span>
          </dd>
          <dt className="eyebrow text-haze">Deposit</dt>
          <dd className="font-mono text-ui text-solar-soft tabular-nums">
            {formatUsd(found.depositUsd)}
          </dd>
          <dt className="eyebrow text-haze">Status</dt>
          <dd className="text-ui text-bone">{STATUS_LABEL[found.status]}</dd>
        </dl>
      )}
    </div>
  );
}
