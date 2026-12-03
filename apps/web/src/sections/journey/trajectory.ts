/**
 * Geometry of the journey diagram, in SVG user units (viewBox 1600 × 900).
 * The Earth is a huge circle whose top just shows as a limb; altitudes are
 * exaggerated ~140× so 400 km reads at this scale. Angles are measured from
 * the vertical, clockwise, so the craft travels left to right.
 */

export const VIEW = { width: 1600, height: 900 } as const;
/** Full drawing on wide screens; a crop around the route on narrow ones. */
export const VIEWBOX = {
  wide: `0 130 ${VIEW.width} ${VIEW.height}`,
  narrow: '500 380 1000 440',
} as const;

/**
 * On narrow screens the whole route would be tiny, so the scene becomes a
 * camera that pans along the route, keeping the craft near the centre.
 */
export const CAMERA = { width: 540, height: 430, y: 350, minX: 400, maxX: 1620 - 540 } as const;

export function cameraViewBox(craftX: number): string {
  const x = Math.min(Math.max(craftX - CAMERA.width / 2, CAMERA.minX), CAMERA.maxX);
  return `${x.toFixed(1)} ${CAMERA.y} ${CAMERA.width} ${CAMERA.height}`;
}
export const EARTH = { cx: 1000, cy: 2700, r: 2000 } as const;
/** Kármán line (100 km) and station orbit (400 km), on the same exaggerated scale. */
export const KARMAN_R = EARTH.r + 70;
export const ORBIT_R = EARTH.r + 240;

export interface Point {
  x: number;
  y: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

export function polar(r: number, deg: number): Point {
  return { x: EARTH.cx + r * Math.sin(rad(deg)), y: EARTH.cy - r * Math.cos(rad(deg)) };
}

/** Unit vector pointing away from the Earth's centre at `deg`. */
function up(deg: number): Point {
  return { x: Math.sin(rad(deg)), y: -Math.cos(rad(deg)) };
}

/** Unit vector along the direction of travel at `deg`. */
function along(deg: number): Point {
  return { x: Math.cos(rad(deg)), y: Math.sin(rad(deg)) };
}

const add = (p: Point, v: Point, k: number): Point => ({ x: p.x + v.x * k, y: p.y + v.y * k });
const fmt = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

export const ANGLE = { pad: -13, insertion: -5, station: 1, deorbit: 6, landing: 13 } as const;

export const POINTS = {
  pad: polar(EARTH.r, ANGLE.pad),
  insertion: polar(ORBIT_R, ANGLE.insertion),
  station: polar(ORBIT_R, ANGLE.station),
  deorbit: polar(ORBIT_R, ANGLE.deorbit),
  landing: polar(EARTH.r, ANGLE.landing),
} as const;

const arc = (to: Point) => `A ${ORBIT_R} ${ORBIT_R} 0 0 1 ${fmt(to)}`;

/** One path per stage, drawn one after another as the reader scrolls. */
export const SEGMENTS = [
  // Launch: straight up off the pad, pitching over until tangent to the orbit.
  `M ${fmt(POINTS.pad)} C ${fmt(add(POINTS.pad, up(ANGLE.pad), 110))} ${fmt(
    add(POINTS.insertion, along(ANGLE.insertion), -380),
  )} ${fmt(POINTS.insertion)}`,
  // Orbit: coast along the 400 km circle to the station.
  `M ${fmt(POINTS.insertion)} ${arc(POINTS.station)}`,
  // Station: seven days docked, carried along the same orbit.
  `M ${fmt(POINTS.station)} ${arc(POINTS.deorbit)}`,
  // Return: a shallow entry, then steeper as the air thickens.
  `M ${fmt(POINTS.deorbit)} C ${fmt(add(POINTS.deorbit, along(ANGLE.deorbit), 420))} ${fmt(
    add(POINTS.landing, up(ANGLE.landing), 70),
  )} ${fmt(POINTS.landing)}`,
] as const;
