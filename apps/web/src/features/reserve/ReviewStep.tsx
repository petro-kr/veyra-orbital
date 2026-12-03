import {
  CABINS,
  flightCode,
  type FlightAvailability,
  MISSIONS,
  quote,
  type ReservationDraft,
} from '@veyra/shared';
import { type ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatStay, formatUsd } from './format';

interface ReviewStepProps {
  flights: FlightAvailability[];
  onEdit: (step: number) => void;
}

/** Step 4: everything on one card, with a way back to each part. */
export function ReviewStep({ flights, onEdit }: ReviewStepProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ReservationDraft>();
  const values = useWatch({ control });

  const flight = flights.find((item) => item.id === values.flightId);
  const mission = MISSIONS.find((item) => item.id === values.tier);
  const cabin = CABINS.find((item) => item.id === mission?.cabin);
  const guests = values.guests ?? 1;
  const price = mission ? quote(mission.id, guests) : null;
  const contact = values.contact;

  return (
    <div className="flex flex-col gap-8">
      <dl className="divide-y divide-hull/70 border-y hairline">
        <Row
          label="Flight"
          onEdit={() => {
            onEdit(0);
          }}
        >
          {flight
            ? `${flightCode(flight.id)} · ${formatStay(flight.departsOn, flight.returnsOn)}`
            : '—'}
        </Row>
        <Row
          label="Mission"
          onEdit={() => {
            onEdit(1);
          }}
        >
          {mission ? `${mission.name} · ${cabin?.name ?? ''} cabin` : '—'}
          <span className="text-mist"> · {guests === 1 ? 'one guest' : 'two guests'}</span>
        </Row>
        <Row
          label="Lead guest"
          onEdit={() => {
            onEdit(2);
          }}
        >
          {contact?.firstName} {contact?.lastName}
          <span className="block text-mist">{contact?.email}</span>
          {contact?.phone ? <span className="block text-mist">{contact.phone}</span> : null}
        </Row>
        {values.notes ? (
          <Row
            label="Notes"
            onEdit={() => {
              onEdit(2);
            }}
          >
            <span className="whitespace-pre-line text-mist">{values.notes}</span>
          </Row>
        ) : null}
      </dl>

      {price && (
        <div className="flex flex-col gap-2 rounded-md bg-void/60 p-5">
          <p className="flex items-baseline justify-between gap-4">
            <span className="eyebrow text-haze">Total fare</span>
            <span className="font-mono text-ui text-mist tabular-nums">
              {formatUsd(price.total)}
            </span>
          </p>
          <p className="flex items-baseline justify-between gap-4">
            <span className="eyebrow text-mist">Deposit, due after your call</span>
            <span className="font-mono text-lead text-solar-soft tabular-nums">
              {formatUsd(price.deposit)}
            </span>
          </p>
        </div>
      )}

      <Checkbox error={errors.consent?.message} {...register('consent')}>
        Hold my seat and let a Veyra advisor contact me about it. Nothing is charged now; the
        deposit stays refundable until medical clearance.
      </Checkbox>
    </div>
  );
}

function Row({
  label,
  onEdit,
  children,
}: {
  label: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 sm:grid-cols-[10rem_1fr_auto]">
      <dt className="eyebrow text-haze">{label}</dt>
      <dd className="col-start-1 text-ui text-bone sm:col-start-2">{children}</dd>
      <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3">
        <button
          type="button"
          onClick={onEdit}
          className="min-h-11 px-2 text-small text-mist underline decoration-hull underline-offset-4 transition-colors duration-(--duration-ui) hover:text-bone"
        >
          Edit<span className="sr-only"> {label.toLowerCase()}</span>
        </button>
      </dd>
    </div>
  );
}
