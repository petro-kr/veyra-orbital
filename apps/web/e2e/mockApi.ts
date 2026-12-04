import { type Page, type Route } from '@playwright/test';
import {
  type ApiError,
  FLIGHT_SCHEDULE,
  type FlightList,
  quote,
  type ReservationCreated,
  reservationLookupSchema,
  reservationSchema,
  SEATS_PER_FLIGHT,
} from '@veyra/shared';

type Reservation = ReservationCreated['reservation'];

export const REFERENCE = 'VY-7K2QPD';

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

const error = (code: string, message: string, fields?: Record<string, string>): ApiError => ({
  error: { code, message, ...(fields ? { fields } : {}) },
});

interface MockOptions {
  /** Seats left per flight; every flight has all its seats by default. */
  seatsLeft?: Partial<Record<string, number>>;
  /** Answer POST /api/reservations with this error instead of a reservation. */
  reserveError?: { status: number; body: ApiError };
}

/**
 * A stand-in for the API that validates with the same shared schemas as the
 * real one, so a form that sends a bad body fails here too. Returns the bodies
 * the page sent, for assertions.
 */
export async function mockApi(page: Page, options: MockOptions = {}) {
  const sent: unknown[] = [];
  const held: Reservation[] = [];

  await page.route('**/api/flights', (route) => {
    const body: FlightList = {
      flights: FLIGHT_SCHEDULE.map((flight) => ({
        ...flight,
        seatsTotal: SEATS_PER_FLIGHT,
        seatsLeft: options.seatsLeft?.[flight.id] ?? SEATS_PER_FLIGHT,
      })),
    };
    return json(route, 200, body);
  });

  await page.route('**/api/reservations', (route) => {
    const payload: unknown = route.request().postDataJSON();
    sent.push(payload);
    if (options.reserveError) {
      return json(route, options.reserveError.status, options.reserveError.body);
    }
    const parsed = reservationSchema.safeParse(payload);
    if (!parsed.success) return json(route, 400, error('validation_failed', 'Invalid body'));
    const input = parsed.data;
    const price = quote(input.tier, input.guests);
    const reservation: Reservation = {
      reference: REFERENCE,
      flightId: input.flightId,
      tier: input.tier,
      guests: input.guests,
      email: input.contact.email,
      totalUsd: price.total,
      depositUsd: price.deposit,
      status: 'held',
      createdAt: new Date().toISOString(),
    };
    held.push(reservation);
    return json(route, 201, { reservation });
  });

  await page.route('**/api/reservations/lookup', (route) => {
    const parsed = reservationLookupSchema.safeParse(route.request().postDataJSON());
    const found = parsed.success
      ? held.find(
          (item) => item.reference === parsed.data.reference && item.email === parsed.data.email,
        )
      : undefined;
    return found
      ? json(route, 200, { reservation: found })
      : json(
          route,
          404,
          error('not_found', 'We could not find a reservation with that reference and email.'),
        );
  });

  return { sent, held };
}

export { error as apiError };
