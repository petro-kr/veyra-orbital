/**
 * Geometry shared by the cabin plans drawn on the habitation ring. A cabin is
 * one segment of the ring, seen from above: the corridor wall is the inner arc,
 * the window the outer arc, both centred on x = 400 of an 800 × 1000 drawing.
 *
 * Furniture is placed in room metres: `u` across the room (right is positive),
 * `v` from the corridor wall (0) towards the window. The same numbers drive the
 * 3D models, so plan and interior never drift apart.
 */

export interface RingSpec {
  /** Plan units per metre. */
  scale: number;
  /** Ring radius of the corridor wall and of the window, in plan units. */
  rIn: number;
  rOut: number;
  /** Half the angle the cabin takes on the ring, in degrees. */
  half: number;
  /** Where the middle of the corridor wall sits on the drawing. */
  innerY: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

export function ringPlan(spec: RingSpec) {
  const { scale: S, rIn, rOut, half } = spec;
  const C = { x: 400, y: spec.innerY - rIn };

  const xy = (r: number, deg: number) =>
    [C.x + r * Math.sin(rad(deg)), C.y + r * Math.cos(rad(deg))] as const;
  const at = (r: number, deg: number) => {
    const [x, y] = xy(r, deg);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  // Arcs run from larger to smaller angle so the sweep stays on the outside.
  const arc = (r: number, from: number, to: number) =>
    `M ${at(r, from)} A ${r} ${r} 0 0 ${from > to ? 1 : 0} ${at(r, to)}`;

  /** Room metres to ring radius and angle. */
  const polar = (u: number, v: number) => {
    const r = rIn + v * S;
    return { r, deg: ((u * S) / r) * (180 / Math.PI) };
  };
  const pointXY = (u: number, v: number) => {
    const { r, deg } = polar(u, v);
    return xy(r, deg);
  };
  const point = (u: number, v: number) => {
    const { r, deg } = polar(u, v);
    return at(r, deg);
  };
  /** A local frame at (u, v): +x along the ring, +y towards the window. */
  const place = (u: number, v: number) => {
    const { r, deg } = polar(u, v);
    return `translate(${at(r, deg)}) rotate(${(-deg).toFixed(2)})`;
  };
  const m = (metres: number) => metres * S;

  const depth = (rOut - rIn) / S;
  /** Half the room's width, along the arc, `v` metres from the corridor wall. */
  const halfWidth = (v: number) => ((rIn + v * S) * rad(half)) / S;
  const area = (rad(half) * (rOut * rOut - rIn * rIn)) / (S * S);

  return {
    S,
    C,
    rIn,
    rOut,
    half,
    depth,
    area,
    xy,
    at,
    arc,
    polar,
    point,
    pointXY,
    place,
    m,
    halfWidth,
  };
}

export type RingPlan = ReturnType<typeof ringPlan>;

/** Cupola Suite: 5.3 m of window, 3.7 m deep, 18 m². */
export const SUITE_RING = ringPlan({ scale: 120, rIn: 2556, rOut: 3000, half: 6.085, innerY: 300 });

/** Aurora: 4.2 m of window, 3 m deep, 12 m². */
export const AURORA_RING = ringPlan({
  scale: 120,
  rIn: 2640,
  rOut: 3000,
  half: 4.819,
  innerY: 330,
});
