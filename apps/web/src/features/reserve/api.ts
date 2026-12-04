import {
  type ApiError,
  apiErrorSchema,
  type FlightAvailability,
  flightListSchema,
  type ReservationCreated,
  reservationCreatedSchema,
  type ReservationFound,
  reservationFoundSchema,
  type ReservationInput,
  type ReservationLookup,
} from '@veyra/shared';
import { type z } from 'zod';

export type RequestError = ApiError['error'] & { status: number };

export type Result<T> = { ok: true; data: T } | { ok: false; error: RequestError };

const NETWORK_ERROR: RequestError = {
  status: 0,
  code: 'network_error',
  message: 'We couldn’t reach our servers. Check your connection and try again.',
};

const UNEXPECTED: RequestError = {
  status: 0,
  code: 'unexpected_response',
  message: 'Something went wrong on our side. Please try again in a moment.',
};

/**
 * fetch + JSON + Zod. Responses are parsed with the shared contracts, so a
 * changed API fails loudly here instead of rendering `undefined` somewhere.
 */
async function request<T extends z.ZodType>(
  schema: T,
  path: string,
  init: RequestInit = {},
): Promise<Result<z.output<T>>> {
  let response: Response;
  try {
    const headers = new Headers(init.headers);
    headers.set('accept', 'application/json');
    response = await fetch(`/api${path}`, { ...init, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return { ok: false, error: NETWORK_ERROR };
  }

  const body: unknown = await response.json().catch(() => undefined);
  if (response.ok) {
    const parsed = schema.safeParse(body);
    return parsed.success ? { ok: true, data: parsed.data } : { ok: false, error: UNEXPECTED };
  }

  const parsed = apiErrorSchema.safeParse(body);
  // A proxy or gateway error page (no JSON) is reported like a network problem.
  if (!parsed.success) return { ok: false, error: { ...UNEXPECTED, status: response.status } };
  return { ok: false, error: { ...parsed.data.error, status: response.status } };
}

export async function fetchFlights(signal?: AbortSignal): Promise<Result<FlightAvailability[]>> {
  const result = await request(flightListSchema, '/flights', signal ? { signal } : {});
  return result.ok ? { ok: true, data: result.data.flights } : result;
}

export function postReservation(
  input: ReservationInput,
): Promise<Result<ReservationCreated['reservation']>> {
  return request(reservationCreatedSchema, '/reservations', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  }).then((result) => (result.ok ? { ok: true, data: result.data.reservation } : result));
}

export function lookupReservation(
  input: ReservationLookup,
): Promise<Result<ReservationFound['reservation']>> {
  return request(reservationFoundSchema, '/reservations/lookup', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  }).then((result) => (result.ok ? { ok: true, data: result.data.reservation } : result));
}
