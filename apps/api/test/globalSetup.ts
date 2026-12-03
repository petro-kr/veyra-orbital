import postgres from 'postgres';
import { createDb } from '../src/db/client.js';
import { runMigrations } from '../src/db/migrate.js';
import { seedFlights } from '../src/db/seed.js';
import { TEST_DATABASE_URL } from './testDb.js';

/** Create the test database if needed, then migrate and seed it once per run. */
export default async function setup(): Promise<void> {
  const url = new URL(TEST_DATABASE_URL);
  const name = url.pathname.slice(1);
  url.pathname = '/postgres';

  const admin = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  try {
    const existing = await admin`select 1 from pg_database where datname = ${name}`;
    if (existing.length === 0) await admin.unsafe(`create database "${name}"`);
  } catch (error) {
    throw new Error(
      `Cannot reach PostgreSQL at ${url.host}. Start it with \`docker compose up -d\`.`,
      { cause: error },
    );
  } finally {
    await admin.end();
  }

  const { db, sql } = createDb(TEST_DATABASE_URL);
  await runMigrations(db);
  await seedFlights(db);
  await sql.end();
}
