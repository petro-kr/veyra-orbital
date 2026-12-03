import { MISSIONS } from './catalogue.js';
import { type MissionTier } from './domain.js';

/** Share of the fare paid to hold a seat. */
export const DEPOSIT_RATE = 0.1;

/** Apogee includes a companion seat at 20% of the fare. */
const APOGEE_COMPANION_RATE = 0.2;

export interface Quote {
  /** Full fare for the booking, US dollars. */
  total: number;
  /** Deposit due to hold the seats, US dollars. */
  deposit: number;
}

/**
 * Price of a booking. Used by the form to show the total before submitting,
 * and by the API to store the amount, so both always agree.
 */
export function quote(tier: MissionTier, guests: number): Quote {
  const mission = MISSIONS.find((item) => item.id === tier);
  if (!mission) throw new Error(`Unknown tier: ${tier}`);
  const companions = Math.max(0, guests - 1);
  const companionRate = tier === 'apogee' ? APOGEE_COMPANION_RATE : 1;
  const total = Math.round(mission.price * (1 + companions * companionRate));
  return { total, deposit: Math.round(total * DEPOSIT_RATE) };
}
