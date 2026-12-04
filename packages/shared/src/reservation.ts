import { z } from 'zod';
import { CABINS, MISSIONS } from './catalogue.js';
import { MISSION_TIERS, type MissionTier } from './domain.js';
import { FLIGHT_IDS } from './flights.js';

/** How many guests the tier’s cabin sleeps. */
export function maxGuestsFor(tier: MissionTier): number {
  const cabinId = MISSIONS.find((mission) => mission.id === tier)?.cabin;
  return CABINS.find((cabin) => cabin.id === cabinId)?.guests ?? 1;
}

/** Absolute bounds; the tier narrows the upper one (see maxGuestsFor). */
export const MIN_GUESTS = 1;
export const MAX_GUESTS = Math.max(...CABINS.map((cabin) => cabin.guests));

const name = (label: string) =>
  z.string().trim().min(1, `Enter your ${label}`).max(80, `Keep your ${label} under 80 characters`);

export const contactSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address').max(254, 'This email address is too long')),
  /** Optional: missing or empty means “no phone”. */
  phone: z
    .string()
    .trim()
    .regex(
      /^(\+?[\d\s().-]{7,20})?$/,
      'Enter a phone number with country code, e.g. +44 20 7946 0000',
    )
    .default(''),
});

const reservationShape = z.object({
  flightId: z.enum(FLIGHT_IDS, 'Choose a flight'),
  tier: z.enum(MISSION_TIERS, 'Choose a mission'),
  guests: z
    .int('Choose how many guests')
    .min(MIN_GUESTS, 'Choose how many guests')
    .max(MAX_GUESTS, `At most ${MAX_GUESTS} guests per booking`),
  contact: contactSchema,
  /** Optional: missing or empty means “no notes”. */
  notes: z.string().trim().max(1000, 'Keep notes under 1000 characters').default(''),
  consent: z.boolean().refine((value) => value, 'Please agree so an advisor can contact you'),
  /**
   * Honeypot: a field people never see. Bots that fill every input fail
   * validation here, on the client and on the server alike.
   */
  website: z.string().max(0, 'Leave this field empty').default(''),
});

const tierAndGuests = reservationShape.pick({ tier: true, guests: true });

/**
 * The reservation request. The web form (React Hook Form + zodResolver) and
 * the API route both validate with this exact schema.
 */
export const reservationSchema = reservationShape.refine(
  (value) => value.guests <= maxGuestsFor(value.tier),
  {
    error: 'This cabin sleeps one guest',
    path: ['guests'],
    // Check the cabin size as soon as tier and guests are valid, even while
    // later steps of the form are still empty.
    when: (payload) => tierAndGuests.safeParse(payload.value).success,
  },
);

/** What the form holds while it is being filled in. */
export type ReservationDraft = z.input<typeof reservationSchema>;
/** What the API receives after parsing (trimmed, lower-cased email). */
export type ReservationInput = z.output<typeof reservationSchema>;

/** Find a reservation again: the reference from the confirmation plus the email it was made with. */
export const reservationLookupSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^VY-[2-9A-HJKMNP-TV-Z]{6}$/,
      'Enter the reference from your confirmation, e.g. VY-7K2QPD',
    ),
  email: contactSchema.shape.email,
});
export type ReservationLookupDraft = z.input<typeof reservationLookupSchema>;
export type ReservationLookup = z.output<typeof reservationLookupSchema>;

/** Fields validated by each step of the form, in order. */
export const RESERVATION_STEPS = [
  { id: 'flight', title: 'Flight', fields: ['flightId'] },
  { id: 'mission', title: 'Mission', fields: ['tier', 'guests'] },
  { id: 'details', title: 'Details', fields: ['contact', 'notes'] },
  { id: 'review', title: 'Review', fields: ['consent'] },
] as const satisfies readonly {
  id: string;
  title: string;
  fields: readonly (keyof ReservationDraft)[];
}[];

export type ReservationStepId = (typeof RESERVATION_STEPS)[number]['id'];
