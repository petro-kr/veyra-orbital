import { describe, expect, it } from 'vitest';
import {
  maxGuestsFor,
  type ReservationDraft,
  reservationLookupSchema,
  reservationSchema,
} from '../src/reservation.js';

const valid: ReservationDraft = {
  flightId: 'vo-02',
  tier: 'apogee',
  guests: 2,
  contact: { firstName: ' Ada ', lastName: 'Lovelace', email: ' ADA@Example.COM ', phone: '' },
  notes: '',
  consent: true,
};

/** The first message per field path, as the API reports it. */
function problems(input: unknown): Record<string, string> {
  const result = reservationSchema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join('.'), issue.message] as const).reverse(),
  );
}

describe('reservationSchema', () => {
  it('trims names, lower-cases the email and fills the optional fields', () => {
    const parsed = reservationSchema.parse(valid);
    expect(parsed.contact).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '',
    });
    expect(parsed.website).toBe('');
  });

  it('refuses a second guest in a one-guest cabin', () => {
    expect(maxGuestsFor('horizon')).toBe(1);
    expect(problems({ ...valid, tier: 'horizon' })).toEqual({
      guests: 'This cabin sleeps one guest',
    });
  });

  it('requires consent and a real email', () => {
    expect(
      problems({ ...valid, consent: false, contact: { ...valid.contact, email: 'ada@' } }),
    ).toEqual({
      'contact.email': 'Enter a valid email address',
      consent: 'Please agree so an advisor can contact you',
    });
  });

  it('accepts international phone numbers and rejects letters', () => {
    const withPhone = (phone: string) => ({ ...valid, contact: { ...valid.contact, phone } });
    expect(problems(withPhone('+44 20 7946 0000'))).toEqual({});
    expect(problems(withPhone('call me'))).toHaveProperty(['contact.phone']);
  });

  it('turns away a filled honeypot', () => {
    expect(problems({ ...valid, website: 'https://spam.example' })).toEqual({
      website: 'Leave this field empty',
    });
  });
});

describe('reservationLookupSchema', () => {
  it('normalises a reference typed in lower case with spaces', () => {
    expect(
      reservationLookupSchema.parse({ reference: ' vy-7k2qpd ', email: 'Ada@Example.com' }),
    ).toEqual({ reference: 'VY-7K2QPD', email: 'ada@example.com' });
  });

  it('rejects letters the reference alphabet leaves out (0, O, 1, I, L, U)', () => {
    for (const reference of [
      'VY-7K2QP0',
      'VY-7K2QPO',
      'VY-7K2QP1',
      'VY-7K2QPI',
      'VY-7K2QPL',
      'VY-7K2QPU',
    ]) {
      expect(reservationLookupSchema.safeParse({ reference, email: 'a@b.co' }).success).toBe(false);
    }
  });
});
