/**
 * Tests use their own database next to the dev one (`veyra_test` on the same
 * server), so running them never wipes reservations made while clicking around.
 */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://veyra:veyra@localhost:5432/veyra_test';
