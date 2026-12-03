import { CABINS, flightCode, MISSIONS, type ReservationCreated } from '@veyra/shared';
import { type Ref } from 'react';
import { Button } from '@/components/ui/Button';
import { formatUsd } from './format';

interface ReservationSuccessProps {
  reservation: ReservationCreated['reservation'];
  firstName: string;
  onReset: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}

/** The held reservation: the reference to keep and what happens next. */
export function ReservationSuccess({
  reservation,
  firstName,
  onReset,
  headingRef,
}: ReservationSuccessProps) {
  const mission = MISSIONS.find((item) => item.id === reservation.tier);
  const cabin = CABINS.find((item) => item.id === mission?.cabin);
  const seats = reservation.guests === 1 ? 'seat is' : 'seats are';

  return (
    <div className="flex flex-col items-center gap-8 py-4 text-center">
      <p className="eyebrow text-solar">Reservation held</p>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="max-w-headline text-display-md text-bone focus-visible:outline-none"
      >
        Your {seats} <em>held,</em> {firstName}.
      </h3>

      <div className="flex flex-col items-center gap-2">
        <p className="eyebrow text-haze">Your reference</p>
        <p className="font-mono text-display-sm tracking-widest text-bone">
          {reservation.reference}
        </p>
      </div>

      <p className="max-w-prose text-body text-mist">
        {mission?.name} · {cabin?.name} cabin on {flightCode(reservation.flightId)}. A reservation
        advisor will write to <span className="text-bone">{reservation.email}</span> within one
        working day to arrange the {formatUsd(reservation.depositUsd)} deposit and your medical
        assessment.
      </p>

      <Button onClick={onReset}>Make another reservation</Button>
    </div>
  );
}
