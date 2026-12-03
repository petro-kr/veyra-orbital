import { type FlightAvailability } from '@veyra/shared';
import { useCallback, useEffect, useState } from 'react';
import { fetchFlights, type RequestError } from './api';

type FlightsState =
  | { status: 'loading' }
  | { status: 'ready'; flights: FlightAvailability[] }
  | { status: 'error'; error: RequestError };

/** The season’s flights with live seat counts. `reload()` refetches (after a 409, say). */
export function useFlights() {
  const [state, setState] = useState<FlightsState>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchFlights(controller.signal).then(
      (result) => {
        setState(
          result.ok
            ? { status: 'ready', flights: result.data }
            : { status: 'error', error: result.error },
        );
      },
      (error: unknown) => {
        // Aborted because the component unmounted or a reload started: nothing to do.
        if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
      },
    );
    return () => {
      controller.abort();
    };
  }, [version]);

  const reload = useCallback(() => {
    setState((current) => (current.status === 'ready' ? current : { status: 'loading' }));
    setVersion((value) => value + 1);
  }, []);

  return { ...state, reload };
}
