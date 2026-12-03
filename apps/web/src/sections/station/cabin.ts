import { type View } from '@/lib/orientation';

/**
 * The Aurora cabin in metres, derived from the 1:40 plan (`CabinPlan.tsx`):
 * x runs across the room, z from the window (negative) to the corridor door
 * (positive), y is up. The ring spins, so "down" is a real floor.
 */
export const ROOM = {
  height: 2.3,
  window: { z: -1.7, halfWidth: 2.62, sill: 0.55, head: 2.0 },
  corridor: { z: 1.4, halfWidth: 1.84 },
} as const;

/** Standing just inside the door, at eye height. */
export const EYE = { x: 0, y: 1.55, z: 1.32 } as const;

export const FURNITURE = {
  bed: { x: 0, z: -1.0, width: 2.3, depth: 1.08, height: 0.48 },
  pillowX: -0.78,
  desk: { x: -1.18, z: 0.74, width: 1.16, depth: 0.45, height: 0.74 },
  chair: { x: -1.18, z: 0.22 },
  store: { x: 1.55, z: 0.35, width: 0.5, depth: 1.3, height: 2.0 },
} as const;

export type CabinSpotId = 'window' | 'bed' | 'desk' | 'store';

export interface CabinSpot {
  id: CabinSpotId;
  label: string;
  /** Camera orientation that looks at it from the door. */
  view: View;
}

export const CABIN_SPOTS: readonly CabinSpot[] = [
  { id: 'window', label: 'Window', view: { yaw: 0, pitch: -0.04 } },
  { id: 'bed', label: 'Bed', view: { yaw: 0, pitch: -0.45 } },
  { id: 'desk', label: 'Desk', view: { yaw: 1.1, pitch: -0.5 } },
  { id: 'store', label: 'Storage', view: { yaw: -1.0, pitch: -0.2 } },
];

export const CABIN_START: View = { yaw: 0, pitch: -0.12 };
