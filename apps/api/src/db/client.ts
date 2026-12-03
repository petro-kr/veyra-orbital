import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

export function createDb(databaseUrl: string) {
  // prepare: false so the same code runs locally and behind transaction-mode poolers such as
  // PgBouncer or Neon's pooled endpoint, which do not support prepared statements.
  const sql = postgres(databaseUrl, { prepare: false, max: 5, onnotice: () => undefined });
  return { db: drizzle(sql, { schema }), sql };
}

export type Db = ReturnType<typeof createDb>['db'];
