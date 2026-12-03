/**
 * Where everything stands in the Aurora and the Cupola Suite, in room metres
 * (`u` across, right positive; `v` from the corridor wall towards the window).
 * Both the 2D plans and the 3D interiors read from here.
 */

export type BedLayout = 'twin' | 'double';

/** A single bed is 0.9 × 2 m, a double 1.6 × 2 m. */
export const BED = { single: 0.9, double: 1.6, length: 2 } as const;

export const SUITE = {
  door: { from: 1.38, to: 2.16 },
  bathEdge: { u: -0.84, v: 1.45 },
  shower: { u: -1.84, v: 0.48, size: 0.85 },
  basin: { u: -1.11, v: 0.27, width: 0.5, depth: 0.44 },
  toilet: { u: -2.12, v: 1.12 },
  wardrobes: { u: [-0.38, 0.3, 0.98], v: 0.34, width: 0.68, depth: 0.6 },
  beds: { v: 2.6, singleU: 2.03, doubleU: -1.68 },
  /** The table slides to the middle of the free floor when the double bed is in. */
  table: { v: 3.15, u: { twin: 0, double: 0.8 }, radius: 0.36, chairOffset: 0.66 },
  /** The private cupola: seven panes set into the floor between the beds. */
  cupola: { u: 0, v: 1.85, radius: 0.65, centre: 0.26 },
} as const;

export const AURORA = {
  door: { from: -0.42, to: 0.38 },
  wardrobes: { u: [-1.12, 1.12], v: 0.34, width: 1.2, depth: 0.6 },
  beds: { v: 1.9, singleU: 1.45 },
  /** The fold-away desk under the window, between the beds. */
  desk: { u: 0, v: 2.72, width: 1.1, depth: 0.45 },
  stools: { u: [-0.3, 0.3], v: 2.2, radius: 0.18 },
} as const;
