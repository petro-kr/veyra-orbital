import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/globalSetup.ts'],
    // Every test file shares one database; run files one after another.
    fileParallelism: false,
    testTimeout: 15_000,
  },
});
