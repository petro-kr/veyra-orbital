import { randomInt } from 'node:crypto';
import {
  flightCode,
  quote,
  type ReservationCreated,
  type ReservationInput,
  type ReservationLookup,
} from '@veyra/shared';
import { and, eq } from 'drizzle-orm';
import { type Db } from '../db/client.js';
import { flights, type ReservationRow, reservations } from '../db/schema.js';
import { AppError, findPostgresError, UNIQUE_VIOLATION } from '../errors.js';
import { seatsBooked } from './flights.js';

// Crockford-style alphabet: no 0/O, 1/I/L, so a code read over the phone is unambiguous.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

/** “VY-7K2QPD”: short enough to read aloud, 30⁶ ≈ 729 million codes. */
export function newReference(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) code += ALPHABET.charAt(randomInt(ALPHABET.length));
  return `VY-${code}`;
}

const seatWord = (count: number) => (count === 1 ? 'seat' : 'seats');

/**
 * Hold seats on a flight. The flight row is locked (`SELECT … FOR UPDATE`)
 * while seats are counted and the reservation is inserted, so two guests
 * racing for the last seat cannot both get it.
 */
export async function createReservation(
  db: Db,
  input: ReservationInput,
  makeReference: () => string = newReference,
): Promise<ReservationCreated['reservation']> {
  const price = quote(input.tier, input.guests);

  // A reference collision is astronomically rare; retry with a fresh code just in case.
  for (let attempt = 1; ; attempt += 1) {
    try {
      const row = await db.transaction(async (tx) => {
        const [flight] = await tx
          .select({ seatsTotal: flights.seatsTotal })
          .from(flights)
          .where(eq(flights.id, input.flightId))
          .for('update');
        if (!flight) {
          throw new AppError(404, 'not_found', 'This flight is not on the schedule.');
        }

        const seatsLeft = flight.seatsTotal - (await seatsBooked(tx, input.flightId));
        if (seatsLeft < input.guests) {
          const code = flightCode(input.flightId);
          throw new AppError(
            409,
            'not_enough_seats',
            seatsLeft <= 0
              ? `${code} is fully booked. Please choose another flight.`
              : `Only ${seatsLeft} ${seatWord(seatsLeft)} left on ${code}.`,
            { flightId: 'Not enough seats on this flight' },
          );
        }

        const [inserted] = await tx
          .insert(reservations)
          .values({
            reference: makeReference(),
            flightId: input.flightId,
            tier: input.tier,
            guests: input.guests,
            firstName: input.contact.firstName,
            lastName: input.contact.lastName,
            email: input.contact.email,
            phone: input.contact.phone || null,
            notes: input.notes || null,
            totalUsd: price.total,
            depositUsd: price.deposit,
          })
          .returning();
        if (!inserted) throw new Error('Insert returned no row');
        return inserted;
      });
      return toContract(row);
    } catch (error) {
      const pgError = findPostgresError(error);
      if (pgError?.code === UNIQUE_VIOLATION) {
        if (pgError.constraint_name === 'reservations_flight_email_live') {
          throw new AppError(
            409,
            'duplicate_reservation',
            `There is already a reservation for this email on ${flightCode(input.flightId)}.`,
            { 'contact.email': 'Already reserved on this flight' },
          );
        }
        if (pgError.constraint_name === 'reservations_reference_unique' && attempt < 3) continue;
      }
      throw error;
    }
  }
}

/**
 * Find a reservation by its reference and the email it was made with. Both
 * must match, and a wrong pair gets the same answer as a missing one, so the
 * endpoint cannot be used to learn which references exist.
 */
export async function findReservation(
  db: Db,
  { reference, email }: ReservationLookup,
): Promise<ReservationCreated['reservation']> {
  const [row] = await db
    .select()
    .from(reservations)
    .where(and(eq(reservations.reference, reference), eq(reservations.email, email)))
    .limit(1);
  if (!row) {
    throw new AppError(
      404,
      'not_found',
      'We could not find a reservation with that reference and email.',
    );
  }
  return toContract(row);
}

function toContract(row: ReservationRow): ReservationCreated['reservation'] {
  return {
    reference: row.reference,
    flightId: row.flightId,
    tier: row.tier,
    guests: row.guests,
    email: row.email,
    totalUsd: row.totalUsd,
    depositUsd: row.depositUsd,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}
