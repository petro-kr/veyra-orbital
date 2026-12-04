import { type ReservationFound, type ReservationLookup } from '@veyra/shared';
import { useCallback, useState } from 'react';
import { lookupReservation, type RequestError } from './api';

type Reservation = ReservationFound['reservation'];

/** Looks a reservation up and keeps the last answer: the reservation or the error. */
export function useReservationLookup() {
  const [found, setFound] = useState<Reservation | null>(null);
  const [error, setError] = useState<RequestError | null>(null);

  const find = useCallback(async (input: ReservationLookup) => {
    setError(null);
    const result = await lookupReservation(input);
    setFound(result.ok ? result.data : null);
    if (!result.ok) setError(result.error);
  }, []);

  return { found, error, find };
}
