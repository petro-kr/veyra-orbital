import {
  reservationCreatedSchema,
  type ReservationDraft,
  reservationFoundSchema,
} from '@veyra/shared';
import { eq, sql as raw } from 'drizzle-orm';
import { type FastifyInstance } from 'fastify';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { createDb } from '../src/db/client.js';
import { reservations } from '../src/db/schema.js';
import { loadEnv } from '../src/env.js';
import { TEST_DATABASE_URL } from './testDb.js';

const { db, sql } = createDb(TEST_DATABASE_URL);
let app: FastifyInstance;

beforeAll(async () => {
  // The suite sends far more requests than one guest would; the limit has its own test below.
  const env = loadEnv({
    NODE_ENV: 'test',
    DATABASE_URL: TEST_DATABASE_URL,
    RATE_LIMIT_MAX: '1000',
  });
  app = await buildApp({ env, db });
});

afterAll(async () => {
  await app.close();
  await sql.end();
});

beforeEach(async () => {
  await db.execute(raw`truncate table ${reservations}`);
});

let counter = 0;
function draft(overrides: Partial<ReservationDraft> = {}): ReservationDraft {
  counter += 1;
  return {
    flightId: 'vo-03',
    tier: 'horizon',
    guests: 1,
    contact: {
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: `guest${counter}@example.com`,
      phone: '',
    },
    notes: '',
    consent: true,
    ...overrides,
  };
}

const reserve = (payload: unknown) =>
  app.inject({ method: 'POST', url: '/api/reservations', payload: payload as object });

async function seatsLeft(flightId: string): Promise<number | undefined> {
  const response = await app.inject({ method: 'GET', url: '/api/flights' });
  const body = response.json<{ flights: { id: string; seatsLeft: number }[] }>();
  return body.flights.find((flight) => flight.id === flightId)?.seatsLeft;
}

describe('GET /api/flights', () => {
  it('lists the six flights of the season with every seat free', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/flights' });
    expect(response.statusCode).toBe(200);
    const { flights } = response.json<{ flights: { seatsLeft: number; id: string }[] }>();
    expect(flights.map((flight) => flight.id)).toEqual([
      'vo-01',
      'vo-02',
      'vo-03',
      'vo-04',
      'vo-05',
      'vo-06',
    ]);
    expect(flights.every((flight) => flight.seatsLeft === 12)).toBe(true);
  });
});

describe('POST /api/reservations', () => {
  it('holds seats, prices them and normalises the email', async () => {
    const response = await reserve(
      draft({
        tier: 'apogee',
        guests: 2,
        contact: { firstName: ' Ada ', lastName: 'Lovelace', email: ' ADA@Example.com ' },
      }),
    );

    expect(response.statusCode).toBe(201);
    const { reservation } = reservationCreatedSchema.parse(response.json());
    expect(reservation).toMatchObject({
      tier: 'apogee',
      guests: 2,
      email: 'ada@example.com',
      status: 'held',
      // Apogee: $2.1M plus a companion seat at 20%.
      totalUsd: 2_520_000,
      depositUsd: 252_000,
    });
    expect(reservation.reference).toMatch(/^VY-[2-9A-HJKMNP-TV-Z]{6}$/);

    const [row] = await db
      .select()
      .from(reservations)
      .where(eq(reservations.reference, reservation.reference));
    expect(row).toMatchObject({ firstName: 'Ada', phone: null, notes: null });
    expect(await seatsLeft('vo-03')).toBe(10);
  });

  it('rejects an invalid body with a message per field', async () => {
    const response = await reserve({
      flightId: 'vo-99',
      tier: 'horizon',
      guests: 1,
      contact: { firstName: '', lastName: 'L', email: 'not-an-email' },
      consent: false,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: {
        code: 'validation_failed',
        message: 'Some fields need attention.',
        fields: {
          flightId: 'Choose a flight',
          'contact.firstName': 'Enter your first name',
          'contact.email': 'Enter a valid email address',
          consent: 'Please agree so an advisor can contact you',
        },
      },
    });
  });

  it('turns away a bot that filled the hidden honeypot field', async () => {
    const response = await reserve({ ...draft(), website: 'https://spam.example' });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      error: { code: 'validation_failed', fields: { website: 'Leave this field empty' } },
    });
    expect(await seatsLeft('vo-03')).toBe(12);
  });

  it('refuses two guests in a single cabin', async () => {
    const response = await reserve(draft({ tier: 'horizon', guests: 2 }));
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      error: { fields: { guests: 'This cabin sleeps one guest' } },
    });
  });

  it('refuses a second live reservation with the same email on a flight', async () => {
    const first = draft();
    expect((await reserve(first)).statusCode).toBe(201);

    const again = await reserve({
      ...first,
      contact: { ...first.contact, email: first.contact.email.toUpperCase() },
    });
    expect(again.statusCode).toBe(409);
    expect(again.json()).toMatchObject({ error: { code: 'duplicate_reservation' } });

    // The same guest can still book another flight.
    expect((await reserve({ ...first, flightId: 'vo-04' })).statusCode).toBe(201);
  });

  it('frees the seats and the email when a reservation is cancelled', async () => {
    const first = draft({ flightId: 'vo-05' });
    await reserve(first);
    await db.update(reservations).set({ status: 'cancelled' });

    expect(await seatsLeft('vo-05')).toBe(12);
    expect((await reserve(first)).statusCode).toBe(201);
  });

  it('says how many seats are left when there are not enough', async () => {
    for (let i = 0; i < 11; i += 1) await reserve(draft({ flightId: 'vo-06' }));

    const response = await reserve(draft({ flightId: 'vo-06', tier: 'apogee', guests: 2 }));
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({
      error: { code: 'not_enough_seats', message: 'Only 1 seat left on VO-06.' },
    });

    expect((await reserve(draft({ flightId: 'vo-06' }))).statusCode).toBe(201);
    const full = await reserve(draft({ flightId: 'vo-06' }));
    expect(full.json()).toMatchObject({
      error: { message: 'VO-06 is fully booked. Please choose another flight.' },
    });
  });

  it('never sells more seats than the flight has, even under concurrent requests', async () => {
    const attempts = await Promise.all(
      Array.from({ length: 20 }, () => reserve(draft({ flightId: 'vo-01' }))),
    );
    const codes = attempts.map((response) => response.statusCode);

    expect(codes.filter((code) => code === 201)).toHaveLength(12);
    expect(codes.filter((code) => code === 409)).toHaveLength(8);
    expect(await seatsLeft('vo-01')).toBe(0);
  });
});

describe('POST /api/reservations/lookup', () => {
  const lookup = (payload: object) =>
    app.inject({ method: 'POST', url: '/api/reservations/lookup', payload });

  it('finds a reservation by reference and email, in any case', async () => {
    const made = reservationCreatedSchema.parse((await reserve(draft())).json()).reservation;

    const response = await lookup({
      reference: ` ${made.reference.toLowerCase()} `,
      email: made.email.toUpperCase(),
    });
    expect(response.statusCode).toBe(200);
    expect(reservationFoundSchema.parse(response.json()).reservation).toEqual(made);
  });

  it('gives the same answer for a wrong email as for a missing reference', async () => {
    const made = reservationCreatedSchema.parse((await reserve(draft())).json()).reservation;

    const wrongEmail = await lookup({ reference: made.reference, email: 'someone@else.com' });
    const missing = await lookup({ reference: 'VY-222222', email: made.email });
    expect(wrongEmail.statusCode).toBe(404);
    expect(wrongEmail.json()).toEqual(missing.json());
  });

  it('checks the reference format before touching the database', async () => {
    const response = await lookup({ reference: 'VY-0OIL00', email: 'ada@example.com' });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      error: {
        fields: { reference: 'Enter the reference from your confirmation, e.g. VY-7K2QPD' },
      },
    });
  });
});

describe('rate limit', () => {
  it('answers with 429 in the shared error shape once a client sends too many', async () => {
    const env = loadEnv({ NODE_ENV: 'test', DATABASE_URL: TEST_DATABASE_URL, RATE_LIMIT_MAX: '2' });
    const limited = await buildApp({ env, db });
    try {
      const send = () =>
        limited.inject({ method: 'POST', url: '/api/reservations', payload: draft() });
      expect((await send()).statusCode).toBe(201);
      expect((await send()).statusCode).toBe(201);

      const third = await send();
      expect(third.statusCode).toBe(429);
      expect(third.json()).toMatchObject({ error: { code: 'rate_limited' } });

      // Reading the schedule is never limited.
      const flights = await limited.inject({ method: 'GET', url: '/api/flights' });
      expect(flights.statusCode).toBe(200);
    } finally {
      await limited.close();
    }
  });
});

describe('errors', () => {
  it('answers unknown routes with the shared error shape', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/nope' });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ error: { code: 'not_found' } });
  });
});
