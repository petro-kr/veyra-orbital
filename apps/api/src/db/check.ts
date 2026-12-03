import { type Sql } from 'postgres';
import { findPostgresError } from '../errors.js';

/**
 * Check at boot that the database is reachable, migrated and seeded, and
 * explain how to fix it if not. Without this, every request answers a bare
 * 500 and the reason is buried in the request log.
 */
export async function checkDatabase(sql: Sql, databaseUrl: string): Promise<string | null> {
  const { host, port } = new URL(databaseUrl);
  const where = `${host}${port ? '' : ':5432'}`;

  try {
    const [row] = await sql<{ count: number }[]>`select count(*)::int as count from flights`;
    if (!row || row.count === 0) return 'The flights table is empty. Run `pnpm db:setup`.';
    return null;
  } catch (error) {
    const pgError = findPostgresError(error);
    const code = pgError?.code ?? (error as { code?: unknown }).code;
    switch (code) {
      case 'ECONNREFUSED':
      case 'ENOTFOUND':
        return `Cannot reach PostgreSQL at ${where}. Start Docker Desktop, then run \`docker compose up -d\`.`;
      case '28P01': // password authentication failed
      case '28000': // role does not exist
      case '3D000': // database does not exist
        return (
          `PostgreSQL at ${where} rejected the login (${pgError?.message ?? code}). ` +
          'Another PostgreSQL (Homebrew or Postgres.app) is probably using that port instead of ' +
          'the Docker one: stop it (e.g. `brew services stop postgresql`), then run ' +
          '`docker compose up -d` and `pnpm db:setup`.'
        );
      case '42P01': // relation does not exist
        return 'The database has no tables yet. Run `pnpm db:setup`.';
      default:
        return `Database check failed: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
}
