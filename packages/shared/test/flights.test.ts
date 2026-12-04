import { describe, expect, it } from 'vitest';
import { STAY_NIGHTS } from '../src/domain.js';
import { FLIGHT_SCHEDULE } from '../src/flights.js';

const DAY = 24 * 60 * 60 * 1000;
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY;

describe('FLIGHT_SCHEDULE', () => {
  it('flies six missions from March to October 2031, as the FAQ promises', () => {
    expect(FLIGHT_SCHEDULE).toHaveLength(6);
    expect(FLIGHT_SCHEDULE[0]?.departsOn).toBe('2031-03-14');
    expect(FLIGHT_SCHEDULE.at(-1)?.departsOn.slice(0, 7)).toBe('2031-10');
  });

  it('launches every six weeks and returns after the stay', () => {
    FLIGHT_SCHEDULE.forEach((flight, index) => {
      expect(days(flight.departsOn, flight.returnsOn)).toBe(STAY_NIGHTS);
      const previous = FLIGHT_SCHEDULE[index - 1];
      if (previous) expect(days(previous.departsOn, flight.departsOn)).toBe(42);
    });
  });
});
