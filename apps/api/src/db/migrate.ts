import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { type Db } from './client.js';
import { runAsScript } from './cli.js';

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Apply every pending SQL migration in apps/api/drizzle. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder });
}

// `pnpm db:migrate`
await runAsScript(import.meta.url, async (db) => {
  await runMigrations(db);
  return 'Migrations applied.';
});
