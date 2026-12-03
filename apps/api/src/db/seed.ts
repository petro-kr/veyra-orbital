import { FLIGHT_SCHEDULE, SEATS_PER_FLIGHT } from '@veyra/shared';
import { sql as raw } from 'drizzle-orm';
import { type Db } from './client.js';
import { runAsScript } from './cli.js';
import { flights } from './schema.js';

/** Insert or update the season’s flights. Safe to run any number of times. */
export async function seedFlights(db: Db): Promise<void> {
  await db
    .insert(flights)
    .values(FLIGHT_SCHEDULE.map((flight) => ({ ...flight, seatsTotal: SEATS_PER_FLIGHT })))
    .onConflictDoUpdate({
      target: flights.id,
      set: {
        departsOn: raw`excluded.departs_on`,
        returnsOn: raw`excluded.returns_on`,
        seatsTotal: raw`excluded.seats_total`,
      },
    });
}

// `pnpm db:seed`
await runAsScript(import.meta.url, async (db) => {
  await seedFlights(db);
  return `Seeded ${FLIGHT_SCHEDULE.length} flights.`;
});
