import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

export function createDb(databaseUrl: string) {
  // Neon's pooler (PgBouncer, transaction mode) does not support prepared statements.
  const sql = postgres(databaseUrl, { prepare: false, max: 5 });
  return { db: drizzle(sql, { schema }), sql };
}

export type Db = ReturnType<typeof createDb>['db'];
