import { STAY_NIGHTS } from './domain.js';

/**
 * The 2031 season: six flights from March to October, twelve seats each,
 * every six weeks (as the FAQ promises). The API seeds its `flights`
 * table from this list, and the form validates flight ids against it, so the
 * schedule exists in exactly one place.
 */

export const SEATS_PER_FLIGHT = 12;

export const FLIGHT_IDS = ['vo-01', 'vo-02', 'vo-03', 'vo-04', 'vo-05', 'vo-06'] as const;
export type FlightId = (typeof FLIGHT_IDS)[number];

export interface ScheduledFlight {
  id: FlightId;
  /** Launch day, ISO date (UTC). */
  departsOn: string;
  /** Splashdown day, ISO date (UTC): seven nights later. */
  returnsOn: string;
}

const LAUNCH_DAYS: Record<FlightId, string> = {
  'vo-01': '2031-03-14',
  'vo-02': '2031-04-25',
  'vo-03': '2031-06-06',
  'vo-04': '2031-07-18',
  'vo-05': '2031-08-29',
  'vo-06': '2031-10-10',
};

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const FLIGHT_SCHEDULE: readonly ScheduledFlight[] = FLIGHT_IDS.map((id) => ({
  id,
  departsOn: LAUNCH_DAYS[id],
  returnsOn: addDays(LAUNCH_DAYS[id], STAY_NIGHTS),
}));

/** “VO-01” — how a flight is written on the page and in emails. */
export function flightCode(id: FlightId): string {
  return id.toUpperCase();
}
