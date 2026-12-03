import { buildApp } from './app.js';
import { checkDatabase } from './db/check.js';
import { createDb } from './db/client.js';
import { loadEnv } from './env.js';

const env = loadEnv();
const { db, sql } = createDb(env.DATABASE_URL);

const problem = await checkDatabase(sql, env.DATABASE_URL);
if (problem) {
  console.error(`\n[api] ${problem}\n`);
  await sql.end({ timeout: 1 });
  process.exit(1);
}

const app = await buildApp({ env, db });
app.addHook('onClose', async () => {
  await sql.end({ timeout: 5 });
});

const shutdown = async (signal: string) => {
  app.log.info(`${signal} received, closing server`);
  await app.close();
  process.exit(0);
};
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

await app.listen({ port: env.PORT, host: env.HOST });
