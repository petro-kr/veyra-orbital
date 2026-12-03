import { defineConfig } from 'tsup';

export default defineConfig({
  // `db/migrate` keeps its folder so its `../../drizzle` path points at apps/api/drizzle
  // from dist/db/migrate.js exactly as it does from src/db/migrate.ts.
  entry: {
    server: 'src/server.ts',
    'db/migrate': 'src/db/migrate.ts',
    'db/seed': 'src/db/seed.ts',
  },
  format: 'esm',
  platform: 'node',
  target: 'node22',
  clean: true,
  sourcemap: true,
  // The shared package ships TypeScript sources, so bundle it into the output.
  noExternal: ['@veyra/shared'],
});
