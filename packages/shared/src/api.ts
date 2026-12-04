import { z } from 'zod';
import { MISSION_TIERS } from './domain.js';
import { FLIGHT_IDS } from './flights.js';

/**
 * Response contracts of the REST API. The API builds responses of these
 * types; the web app parses responses with these schemas instead of trusting
 * the network.
 */

const isoDate = z.iso.date();

export const flightAvailabilitySchema = z.object({
  id: z.enum(FLIGHT_IDS),
  departsOn: isoDate,
  returnsOn: isoDate,
  seatsTotal: z.int().positive(),
  seatsLeft: z.int().nonnegative(),
});
export type FlightAvailability = z.infer<typeof flightAvailabilitySchema>;

export const flightListSchema = z.object({ flights: z.array(flightAvailabilitySchema) });
export type FlightList = z.infer<typeof flightListSchema>;

export const reservationCreatedSchema = z.object({
  reservation: z.object({
    reference: z.string(),
    flightId: z.enum(FLIGHT_IDS),
    tier: z.enum(MISSION_TIERS),
    guests: z.int().positive(),
    email: z.email(),
    totalUsd: z.int().nonnegative(),
    depositUsd: z.int().nonnegative(),
    status: z.enum(['held', 'confirmed', 'cancelled']),
    createdAt: z.iso.datetime({ offset: true }),
  }),
});
export type ReservationCreated = z.infer<typeof reservationCreatedSchema>;

/** `POST /api/reservations/lookup` answers with the same reservation shape. */
export const reservationFoundSchema = reservationCreatedSchema;
export type ReservationFound = ReservationCreated;

export const API_ERROR_CODES = [
  'validation_failed',
  'not_enough_seats',
  'duplicate_reservation',
  'not_found',
  'rate_limited',
  'bad_request',
  'internal_error',
] as const;

/** Every error response: `{ error: { code, message, fields? } }`. */
export const apiErrorSchema = z.object({
  error: z.object({
    // Unknown codes are kept as strings so a newer API never breaks an older client.
    code: z.union([z.enum(API_ERROR_CODES), z.string()]),
    message: z.string(),
    /** Field path (e.g. `contact.email`) → first problem with that field. */
    fields: z.record(z.string(), z.string()).optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
