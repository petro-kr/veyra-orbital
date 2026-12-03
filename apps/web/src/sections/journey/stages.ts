export interface Telemetry {
  /** Mission elapsed time, seconds. */
  t: number;
  /** Altitude, km. */
  alt: number;
  /** Velocity, km/h. */
  vel: number;
}

export interface Stage {
  id: 'launch' | 'orbit' | 'station' | 'return';
  label: string;
  title: string;
  body: string;
  from: Telemetry;
  to: Telemetry;
}

const HOUR = 3600;
const DAY = 24 * HOUR;
const ORBITAL_VELOCITY = 27_600;

export const STAGES: readonly Stage[] = [
  {
    id: 'launch',
    label: 'Launch',
    title: 'Eight minutes, forty seconds.',
    body: 'The only loud part of the week. A reusable crew vehicle climbs from the coast, and the sky outside your window turns from blue to black.',
    from: { t: 0, alt: 0, vel: 0 },
    to: { t: 520, alt: 400, vel: ORBITAL_VELOCITY },
  },
  {
    id: 'orbit',
    label: 'Orbit',
    title: 'The first sunrise.',
    body: 'Six unhurried hours to catch up with the station. Belts off, the cabin goes quiet, and the planet turns slowly beneath you.',
    from: { t: 520, alt: 400, vel: ORBITAL_VELOCITY },
    to: { t: 6 * HOUR, alt: 400, vel: ORBITAL_VELOCITY },
  },
  {
    id: 'station',
    label: 'Station',
    title: 'Docked at Veyra.',
    body: 'A soft capture, a hatch swings open, and the week begins: seven nights, a hundred and twelve sunrises, never more than twelve guests aboard.',
    from: { t: 6 * HOUR, alt: 400, vel: ORBITAL_VELOCITY },
    to: { t: 7 * DAY + 6 * HOUR, alt: 400, vel: ORBITAL_VELOCITY },
  },
  {
    id: 'return',
    label: 'Return',
    title: 'The long glide home.',
    body: 'Fifteen glowing minutes through the atmosphere, then parachutes and the sea. You come back with a different sense of scale.',
    from: { t: 7 * DAY + 6 * HOUR, alt: 400, vel: ORBITAL_VELOCITY },
    to: { t: 7 * DAY + 7 * HOUR, alt: 0, vel: 0 },
  },
];

const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Which stage a 0–1 scroll progress falls in, and how far through it. */
export function stageAt(progress: number): { index: number; local: number } {
  const scaled = Math.min(Math.max(progress, 0), 1) * STAGES.length;
  const index = Math.min(Math.floor(scaled), STAGES.length - 1);
  return { index, local: scaled - index };
}

export function telemetryAt(progress: number): Telemetry {
  const { index, local } = stageAt(progress);
  const stage = STAGES[index];
  if (!stage) return { t: 0, alt: 0, vel: 0 };
  const k = smooth(local);
  return {
    t: lerp(stage.from.t, stage.to.t, k),
    alt: lerp(stage.from.alt, stage.to.alt, k),
    vel: lerp(stage.from.vel, stage.to.vel, k),
  };
}

const pad = (value: number) => String(Math.floor(value)).padStart(2, '0');
const numberFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

/** Mission elapsed time as `T+ 07d 06:00:00`. */
export function formatElapsed(seconds: number): string {
  const d = seconds / DAY;
  const h = (seconds % DAY) / HOUR;
  const m = (seconds % HOUR) / 60;
  const s = seconds % 60;
  return `T+ ${pad(d)}d ${pad(h)}:${pad(m)}:${pad(s)}`;
}

export const formatNumber = (value: number) => numberFormat.format(value);
