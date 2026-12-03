import { type ReservationCreated, type ReservationInput } from '@veyra/shared';
import { useCallback, useState } from 'react';
import { postReservation, type Result } from './api';

type Reservation = ReservationCreated['reservation'];

/** Submits a reservation and remembers the one that succeeded. */
export function useCreateReservation() {
  const [reservation, setReservation] = useState<Reservation | null>(null);

  const submit = useCallback(async (input: ReservationInput): Promise<Result<Reservation>> => {
    const result = await postReservation(input);
    if (result.ok) setReservation(result.data);
    return result;
  }, []);

  const reset = useCallback(() => {
    setReservation(null);
  }, []);

  return { reservation, submit, reset };
}
