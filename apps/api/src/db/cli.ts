import { pathToFileURL } from 'node:url';
import { createDb, type Db } from './client.js';

/**
 * Run `task` against DATABASE_URL when the calling module is the entry point
 * (`tsx src/db/seed.ts`), and do nothing when it is imported by tests.
 */
export async function runAsScript(moduleUrl: string, task: (db: Db) => Promise<string>) {
  const entry = process.argv[1];
  if (!entry || pathToFileURL(entry).href !== moduleUrl) return;

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env.');
    process.exit(1);
  }
  const { db, sql } = createDb(url);
  try {
    console.warn(await task(db));
  } finally {
    await sql.end();
  }
}
