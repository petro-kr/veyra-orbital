import {
  CABINS,
  maxGuestsFor,
  MISSIONS,
  quote,
  type MissionTier,
  type ReservationDraft,
} from '@veyra/shared';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { ChoiceCard } from '@/components/ui/ChoiceCard';
import { FieldMessage } from '@/components/ui/FieldMessage';
import { formatUsd } from './format';

const GUEST_OPTIONS = [1, 2] as const;

/** Step 2: the tier (which decides the cabin) and how many guests travel. */
export function MissionStep() {
  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<ReservationDraft>();
  // No default tier unless the guest came from a mission card, so it can be undefined.
  const tier = useWatch({ control, name: 'tier' }) as MissionTier | undefined;
  const guests = useWatch({ control, name: 'guests' });
  const maxGuests = tier ? maxGuestsFor(tier) : 2;
  const price = tier ? quote(tier, guests) : null;

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-small text-mist">Mission</legend>
        {MISSIONS.map((mission) => {
          const cabin = CABINS.find((item) => item.id === mission.cabin);
          return (
            <ChoiceCard
              key={mission.id}
              value={mission.id}
              {...register('tier', {
                onChange: () => {
                  // A single cabin cannot take a companion: drop back to one guest.
                  const next = getValues('tier');
                  if (getValues('guests') > maxGuestsFor(next)) {
                    setValue('guests', 1, { shouldValidate: true });
                  }
                },
              })}
            >
              <span className="flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-1 p-4 md:p-5">
                <span className="flex flex-col gap-1">
                  <span className="font-display text-display-sm text-bone">{mission.name}</span>
                  <span className="text-small text-mist">
                    {cabin?.name} cabin · {cabin?.area}&nbsp;m² · sleeps {cabin?.guests}
                  </span>
                </span>
                <span className="font-mono text-ui text-bone tabular-nums">
                  {formatUsd(mission.price)}
                  <span className="eyebrow text-haze"> / guest</span>
                </span>
              </span>
            </ChoiceCard>
          );
        })}
        <FieldMessage id="tier-error" error={errors.tier?.message} />
      </fieldset>

      <Controller
        control={control}
        name="guests"
        render={({ field, fieldState }) => (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-small text-mist">Guests</legend>
            <div className="grid grid-cols-2 gap-3">
              {GUEST_OPTIONS.map((count) => (
                <ChoiceCard
                  key={count}
                  name={field.name}
                  value={count}
                  checked={field.value === count}
                  disabled={count > maxGuests}
                  onChange={() => {
                    field.onChange(count);
                  }}
                  onBlur={field.onBlur}
                  ref={count === 1 ? field.ref : undefined}
                >
                  <span className="flex w-full items-center justify-center p-3 text-ui text-bone">
                    {count === 1 ? 'Just me' : 'Two guests'}
                  </span>
                </ChoiceCard>
              ))}
            </div>
            <FieldMessage
              id="guests-message"
              error={fieldState.error?.message}
              hint={
                maxGuests < 2
                  ? 'This cabin sleeps one. Apogee and Zenith take a companion.'
                  : tier === 'apogee'
                    ? 'Apogee includes a companion seat at 20% of the fare.'
                    : undefined
              }
            />
          </fieldset>
        )}
      />

      {price && (
        <dl className="flex flex-wrap justify-between gap-4 border-t hairline pt-6">
          <div className="flex flex-col gap-1">
            <dt className="eyebrow text-haze">Total fare</dt>
            <dd className="font-mono text-lead text-bone tabular-nums">{formatUsd(price.total)}</dd>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <dt className="eyebrow text-haze">Deposit to hold</dt>
            <dd className="font-mono text-lead text-solar-soft tabular-nums">
              {formatUsd(price.deposit)}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
