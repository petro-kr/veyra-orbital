import { useEffect, useState } from 'react';

/** One lap of a 400 km orbit, seconds. Sixteen sunrises a day. */
export const ORBIT_PERIOD_S = 92 * 60;
/** Arbitrary but fixed phase so every visitor sees the same countdown. */
const SUNRISE_PHASE_S = 1_337;

export interface OrbitClock {
  /** Current UTC time, HH:MM:SS. */
  utc: string;
  /** Time to the next orbital sunrise, MM:SS. */
  nextSunrise: string;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function readOrbitClock(now: number): OrbitClock {
  const date = new Date(now);
  const utc = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
  const seconds = Math.floor(now / 1000);
  const remaining = ORBIT_PERIOD_S - ((seconds - SUNRISE_PHASE_S) % ORBIT_PERIOD_S);
  const nextSunrise = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
  return { utc, nextSunrise };
}

/** Ticks once a second, aligned to the wall clock so digits change together. */
export function useOrbitClock(): OrbitClock {
  const [clock, setClock] = useState(() => readOrbitClock(Date.now()));

  useEffect(() => {
    let timeout = 0;
    const tick = () => {
      const now = Date.now();
      setClock(readOrbitClock(now));
      timeout = window.setTimeout(tick, 1000 - (now % 1000));
    };
    timeout = window.setTimeout(tick, 1000 - (Date.now() % 1000));
    return () => {
      window.clearTimeout(timeout);
    };
  }, []);

  return clock;
}
