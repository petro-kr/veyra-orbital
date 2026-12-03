import { flightCode, type ReservationDraft } from '@veyra/shared';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { ChoiceCard } from '@/components/ui/ChoiceCard';
import { FieldMessage } from '@/components/ui/FieldMessage';
import { FormAlert } from './FormAlert';
import { formatStay, seatsLeftLabel } from './format';
import { type useFlights } from './useFlights';

/** Step 1: one of the six launch dates, with live seats left. */
export function FlightStep({ flights }: { flights: ReturnType<typeof useFlights> }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ReservationDraft>();
  const error = errors.flightId?.message;

  if (flights.status === 'error') {
    return (
      <FormAlert title="We couldn’t load the flights.">
        <p className="text-small text-mist">{flights.error.message}</p>
        <div>
          <Button onClick={flights.reload} arrow="forward">
            Try again
          </Button>
        </div>
      </FormAlert>
    );
  }

  return (
    <fieldset
      className="flex flex-col gap-4"
      aria-describedby={error ? 'flight-error' : undefined}
      aria-busy={flights.status === 'loading'}
    >
      <legend className="sr-only">Launch date</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {flights.status === 'loading'
          ? Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="h-24 animate-pulse rounded-md border hairline bg-void/50"
              />
            ))
          : flights.flights.map((flight) => {
              const soldOut = flight.seatsLeft <= 0;
              const low = flight.seatsLeft > 0 && flight.seatsLeft <= 3;
              return (
                <ChoiceCard
                  key={flight.id}
                  value={flight.id}
                  disabled={soldOut}
                  aria-label={`${flightCode(flight.id)}, ${formatStay(flight.departsOn, flight.returnsOn)}, ${seatsLeftLabel(flight.seatsLeft)}`}
                  {...register('flightId')}
                >
                  <span className="flex w-full flex-col gap-2 p-4 md:p-5">
                    <span className="flex items-center justify-between gap-3 eyebrow">
                      <span className="text-solar">{flightCode(flight.id)}</span>
                      <span className={low ? 'text-solar-soft' : 'text-haze'}>
                        {seatsLeftLabel(flight.seatsLeft)}
                      </span>
                    </span>
                    <span className="text-lead text-bone">
                      {formatStay(flight.departsOn, flight.returnsOn)}
                    </span>
                  </span>
                </ChoiceCard>
              );
            })}
      </div>
      <FieldMessage id="flight-error" error={error} />
    </fieldset>
  );
}
