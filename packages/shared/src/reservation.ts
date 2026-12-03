import { z } from 'zod';
import { CABIN_TYPES, MISSION_TIERS } from './domain.js';

/**
 * Draft of the reservation payload. The web form and the API both validate
 * against this schema; refine it when the booking flow is built.
 */
export const reservationSchema = z.object({
  missionId: z.string().min(1, 'Choose a mission date'),
  tier: z.enum(MISSION_TIERS),
  cabin: z.enum(CABIN_TYPES),
  guest: z.object({
    firstName: z.string().trim().min(1, 'Enter your first name').max(80),
    lastName: z.string().trim().min(1, 'Enter your last name').max(80),
    email: z.email('Enter a valid email'),
  }),
});

export type ReservationInput = z.infer<typeof reservationSchema>;
