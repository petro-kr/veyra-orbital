import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../src/catalogue.js';
import { DEPOSIT_RATE, quote } from '../src/pricing.js';

describe('quote', () => {
  it('charges one fare for one guest, with a 10% deposit', () => {
    expect(quote('horizon', 1)).toEqual({ total: 1_450_000, deposit: 145_000 });
  });

  it('adds the Apogee companion seat at 20% of the fare', () => {
    expect(quote('apogee', 2)).toEqual({ total: 2_520_000, deposit: 252_000 });
  });

  it('charges a full second fare on every other tier', () => {
    expect(quote('zenith', 2).total).toBe(6_800_000);
  });

  it('keeps every amount a whole number of dollars', () => {
    for (const mission of MISSIONS) {
      for (const guests of [1, 2]) {
        const { total, deposit } = quote(mission.id, guests);
        expect(Number.isInteger(total)).toBe(true);
        expect(deposit).toBe(Math.round(total * DEPOSIT_RATE));
      }
    }
  });
});
