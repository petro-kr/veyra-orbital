import { type FlightAvailability, type FlightId } from '@veyra/shared';
import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { type Db } from '../db/client.js';
import { flights, reservations } from '../db/schema.js';

type Executor = Pick<Db, 'select'>;

/** Guests on live (not cancelled) reservations, per flight. */
const bookedSeats = sql<number>`coalesce(sum(${reservations.guests}), 0)::int`;

const liveReservationsOf = and(
  eq(reservations.flightId, flights.id),
  ne(reservations.status, 'cancelled'),
);

/** Every flight of the season with the seats still free, by launch date. */
export async function listFlights(db: Executor): Promise<FlightAvailability[]> {
  const rows = await db
    .select({
      id: flights.id,
      departsOn: flights.departsOn,
      returnsOn: flights.returnsOn,
      seatsTotal: flights.seatsTotal,
      booked: bookedSeats,
    })
    .from(flights)
    .leftJoin(reservations, liveReservationsOf)
    .groupBy(flights.id)
    .orderBy(asc(flights.departsOn));

  return rows.map(({ booked, ...flight }) => ({
    ...flight,
    seatsLeft: Math.max(0, flight.seatsTotal - booked),
  }));
}

/** Seats taken on one flight. Call inside the transaction that locked the flight row. */
export async function seatsBooked(db: Executor, flightId: FlightId): Promise<number> {
  const [row] = await db
    .select({ booked: bookedSeats })
    .from(reservations)
    .where(and(eq(reservations.flightId, flightId), ne(reservations.status, 'cancelled')));
  return row?.booked ?? 0;
}
