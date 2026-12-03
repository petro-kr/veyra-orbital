import { FLIGHT_IDS, MISSION_TIERS } from '@veyra/shared';
import { sql } from 'drizzle-orm';
import {
  check,
  date,
  integer,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const missionTier = pgEnum('mission_tier', MISSION_TIERS);
export const reservationStatus = pgEnum('reservation_status', ['held', 'confirmed', 'cancelled']);

/** One launch of the season. Seeded from FLIGHT_SCHEDULE in @veyra/shared. */
export const flights = pgTable(
  'flights',
  {
    id: text('id', { enum: FLIGHT_IDS }).primaryKey(),
    departsOn: date('departs_on', { mode: 'string' }).notNull(),
    returnsOn: date('returns_on', { mode: 'string' }).notNull(),
    seatsTotal: smallint('seats_total').notNull(),
  },
  (table) => [
    check('flights_seats_total_positive', sql`${table.seatsTotal} > 0`),
    check('flights_returns_after_departure', sql`${table.returnsOn} > ${table.departsOn}`),
  ],
);

/** A held request for seats. An advisor confirms it after the deposit. */
export const reservations = pgTable(
  'reservations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Short human code shown to the guest, e.g. VY-7K2QPD. */
    reference: text('reference').notNull().unique(),
    flightId: text('flight_id', { enum: FLIGHT_IDS })
      .notNull()
      .references(() => flights.id, { onDelete: 'restrict' }),
    tier: missionTier('tier').notNull(),
    guests: smallint('guests').notNull(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    /** Stored lower-cased by the shared schema. */
    email: text('email').notNull(),
    phone: text('phone'),
    notes: text('notes'),
    totalUsd: integer('total_usd').notNull(),
    depositUsd: integer('deposit_usd').notNull(),
    status: reservationStatus('status').notNull().default('held'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('reservations_guests_range', sql`${table.guests} between 1 and 2`),
    check('reservations_amounts_positive', sql`${table.totalUsd} > 0 and ${table.depositUsd} > 0`),
    // One live reservation per guest per flight; a cancelled one can be made again.
    // Also serves the seats-left sum, which filters on the same flight and status.
    uniqueIndex('reservations_flight_email_live')
      .on(table.flightId, table.email)
      .where(sql`${table.status} <> 'cancelled'`),
  ],
);

export type ReservationRow = typeof reservations.$inferSelect;
