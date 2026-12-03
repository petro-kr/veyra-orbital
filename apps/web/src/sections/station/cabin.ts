import { type CabinType } from '@veyra/shared';
import { type View } from '@/lib/orientation';
import { AURORA, BED, type BedLayout, SUITE } from './layouts';
import { AURORA_RING, type RingPlan, SUITE_RING } from './ringPlan';

/**
 * The cabins in 3D, in metres: x runs across the room, z from the window
 * (negative) to the corridor wall (positive), y is up. The ring spins, so
 * "down" is a real floor. Aurora and the Cupola Suite are built from the same
 * layouts as their plans (`layouts.ts`): x = u, z = corridor z − v.
 */

/** Every cabin in the catalogue has a plan and an interior. */
export type PlannedCabin = CabinType;

export interface CabinRoom {
  height: number;
  corridor: { z: number; halfWidth: number };
  window: { z: number; halfWidth: number; sill: number; head: number; mullions: readonly number[] };
  /** Centre and width of the door frame on the corridor wall. */
  door: { x: number; width: number };
}

/** Every piece has a position on the floor and a turn about the vertical (radians). */
interface Placed {
  x: number;
  z: number;
  rot: number;
}

export type Piece =
  /** Width across, `length` from foot to head; the head is at local +z. */
  | (Placed & { kind: 'bed'; width: number; length: number })
  /** Doors on the local +z face. */
  | (Placed & { kind: 'wardrobe'; width: number; depth: number; height: number; doors: number })
  /** A top on side panels at the given local x positions. */
  | (Placed & {
      kind: 'desk';
      width: number;
      depth: number;
      height: number;
      panels: readonly number[];
    })
  | (Placed & { kind: 'stool' })
  | (Placed & { kind: 'table'; radius: number })
  /** Faces local +x, back on the −x side. */
  | (Placed & { kind: 'chair' })
  /** Square tray, glass screen on the local +x side. */
  | (Placed & { kind: 'shower'; size: number })
  /** Wall-hung, facing local +x. */
  | (Placed & { kind: 'toilet' })
  /** Vanity with its back to the wall on the local +z side, mirror above. */
  | (Placed & { kind: 'basin'; width: number; depth: number });

export interface CabinSpot {
  id: string;
  label: string;
  /** Camera orientation that looks at it from the eye. */
  view: View;
}

export interface CabinModel {
  name: string;
  room: CabinRoom;
  /** Standing just inside the door, at eye height. */
  eye: { x: number; y: number; z: number };
  pieces: readonly Piece[];
  /** Warm bedside lamps; each is also a light. */
  lamps: readonly { x: number; y: number; z: number }[];
  /** A floor of a different finish, as a polygon of (x, z). */
  wetFloor?: readonly (readonly [number, number])[];
  /** A seven-pane window in the floor. */
  cupola?: { x: number; z: number; radius: number; centre: number };
  spots: readonly CabinSpot[];
}

export interface CabinOptions {
  beds: BedLayout;
  cupola: boolean;
}

export const CABIN_START: View = { yaw: 0, pitch: -0.12 };

/** The orientation that looks from the eye at a point. */
function lookAt(eye: CabinModel['eye'], [x, y, z]: readonly [number, number, number]): View {
  const dx = x - eye.x;
  const dz = z - eye.z;
  return {
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(y - eye.y, Math.hypot(dx, dz)),
  };
}

/** The room box of a ring cabin, and a converter from room metres. */
function ringRoom(ring: RingPlan, extra: Pick<CabinRoom, 'door'> & Partial<CabinRoom['window']>) {
  const half = ring.depth / 2;
  const room: CabinRoom = {
    height: 2.3,
    corridor: { z: half, halfWidth: ring.halfWidth(0) },
    window: {
      z: -half,
      halfWidth: ring.halfWidth(ring.depth),
      sill: extra.sill ?? 0.55,
      head: extra.head ?? 2.0,
      mullions: extra.mullions ?? [0],
    },
    door: extra.door,
  };
  const z = (v: number) => half - v;
  /** The side walls lean out towards the window by this angle. */
  const wallAngle = Math.atan2(room.window.halfWidth - room.corridor.halfWidth, ring.depth);
  return { room, z, wallAngle };
}

/* ---------------------------------------------------------------- Meridian */

const MERIDIAN_EYE = { x: 0, y: 1.55, z: 1.32 };

const MERIDIAN: CabinModel = {
  name: 'Meridian',
  room: {
    height: 2.3,
    window: { z: -1.7, halfWidth: 2.62, sill: 0.55, head: 2.0, mullions: [-1.31, 0, 1.31] },
    corridor: { z: 1.4, halfWidth: 1.84 },
    door: { x: 0.2, width: 0.94 },
  },
  eye: MERIDIAN_EYE,
  pieces: [
    { kind: 'bed', x: 0, z: -1.0, rot: -Math.PI / 2, width: 1.08, length: 2.3 },
    {
      kind: 'desk',
      x: -1.18,
      z: 0.74,
      rot: 0,
      width: 1.16,
      depth: 0.45,
      height: 0.74,
      panels: [-0.55],
    },
    { kind: 'stool', x: -1.18, z: 0.22, rot: 0 },
    {
      kind: 'wardrobe',
      x: 1.55,
      z: 0.35,
      rot: -Math.PI / 2,
      width: 1.3,
      depth: 0.5,
      height: 2.0,
      doors: 2,
    },
  ],
  lamps: [{ x: -1.7, y: 1.05, z: -0.95 }],
  spots: [
    { id: 'window', label: 'Window', view: { yaw: 0, pitch: -0.04 } },
    { id: 'bed', label: 'Bed', view: { yaw: 0, pitch: -0.45 } },
    { id: 'desk', label: 'Desk', view: { yaw: 1.1, pitch: -0.5 } },
    { id: 'store', label: 'Storage', view: { yaw: -1.0, pitch: -0.2 } },
  ],
};

/* ------------------------------------------------------------------ Aurora */

function aurora(): CabinModel {
  const ring = AURORA_RING;
  const { room, z, wallAngle } = ringRoom(ring, {
    door: { x: (AURORA.door.from + AURORA.door.to) / 2, width: AURORA.door.to - AURORA.door.from },
    mullions: [-0.7, 0.7],
  });
  const eye = { x: 0, y: 1.55, z: z(0.95) };
  const { beds, desk, stools, wardrobes } = AURORA;
  const headZ = z(beds.v - BED.length / 2 + 0.1);

  return {
    name: 'Aurora',
    room,
    eye,
    pieces: [
      ...wardrobes.u.map((u): Piece => ({
        kind: 'wardrobe',
        x: u,
        z: z(wardrobes.v),
        rot: Math.PI,
        width: wardrobes.width,
        depth: wardrobes.depth,
        height: 2.1,
        doors: 2,
      })),
      { kind: 'bed', x: -beds.singleU, z: z(beds.v), rot: wallAngle, width: BED.single, length: 2 },
      { kind: 'bed', x: beds.singleU, z: z(beds.v), rot: -wallAngle, width: BED.single, length: 2 },
      {
        kind: 'desk',
        x: desk.u,
        z: z(desk.v),
        rot: 0,
        width: desk.width,
        depth: desk.depth,
        height: 0.72,
        panels: [],
      },
      ...stools.u.map((u): Piece => ({ kind: 'stool', x: u, z: z(stools.v), rot: 0 })),
    ],
    lamps: [
      { x: -ring.halfWidth(0.9) + 0.12, y: 1.05, z: headZ },
      { x: ring.halfWidth(0.9) - 0.12, y: 1.05, z: headZ },
    ],
    spots: [
      { id: 'window', label: 'Window', view: lookAt(eye, [0, 1.3, room.window.z]) },
      { id: 'left-bed', label: 'Left bed', view: lookAt(eye, [-beds.singleU, 0.4, z(beds.v)]) },
      { id: 'right-bed', label: 'Right bed', view: lookAt(eye, [beds.singleU, 0.4, z(beds.v)]) },
      { id: 'desk', label: 'Desk', view: lookAt(eye, [desk.u, 0.7, z(desk.v)]) },
      {
        id: 'wardrobe',
        label: 'Wardrobe',
        view: lookAt(eye, [-wardrobes.u[1], 1.1, z(wardrobes.v)]),
      },
    ],
  };
}

/* ------------------------------------------------------------ Cupola Suite */

function suite({ beds, cupola }: CabinOptions): CabinModel {
  const ring = SUITE_RING;
  const { room, z, wallAngle } = ringRoom(ring, {
    door: { x: (SUITE.door.from + SUITE.door.to) / 2, width: SUITE.door.to - SUITE.door.from },
    sill: 0.35,
    head: 2.12,
    mullions: [-1.33, 0, 1.33],
  });
  const eye = { x: 0.7, y: 1.55, z: z(1.05) };
  const { shower, basin, toilet, wardrobes, table, bathEdge } = SUITE;
  const twin = beds === 'twin';
  const bedZ = z(SUITE.beds.v);
  const headZ = z(SUITE.beds.v - BED.length / 2 + 0.1);
  const tableU = table.u[beds];
  const edgeZ = z(bathEdge.v);

  const bedPieces: Piece[] = twin
    ? [
        {
          kind: 'bed',
          x: -SUITE.beds.singleU,
          z: bedZ,
          rot: wallAngle,
          width: BED.single,
          length: 2,
        },
        {
          kind: 'bed',
          x: SUITE.beds.singleU,
          z: bedZ,
          rot: -wallAngle,
          width: BED.single,
          length: 2,
        },
      ]
    : [
        {
          kind: 'bed',
          x: SUITE.beds.doubleU,
          z: bedZ,
          rot: wallAngle,
          width: BED.double,
          length: 2,
        },
      ];

  const lamps = twin
    ? [
        { x: -ring.halfWidth(1.7) + 0.12, y: 1.05, z: headZ },
        { x: ring.halfWidth(1.7) - 0.12, y: 1.05, z: headZ },
      ]
    : [
        { x: -ring.halfWidth(1.7) + 0.12, y: 1.05, z: headZ },
        { x: SUITE.beds.doubleU + BED.double / 2 + 0.2, y: 0.75, z: headZ },
      ];

  return {
    name: 'Cupola Suite',
    room,
    eye,
    pieces: [
      ...wardrobes.u.map((u): Piece => ({
        kind: 'wardrobe',
        x: u,
        z: z(wardrobes.v),
        rot: Math.PI,
        width: wardrobes.width,
        depth: wardrobes.depth,
        height: 2.1,
        doors: 1,
      })),
      { kind: 'shower', x: shower.u, z: z(shower.v), rot: 0, size: shower.size },
      {
        kind: 'basin',
        x: basin.u,
        z: z(basin.v),
        rot: 0,
        width: basin.width,
        depth: basin.depth,
      },
      { kind: 'toilet', x: toilet.u, z: z(toilet.v), rot: wallAngle },
      ...bedPieces,
      { kind: 'table', x: tableU, z: z(table.v), rot: 0, radius: table.radius },
      { kind: 'chair', x: tableU - table.chairOffset, z: z(table.v), rot: 0 },
      { kind: 'chair', x: tableU + table.chairOffset, z: z(table.v), rot: Math.PI },
    ],
    lamps,
    wetFloor: [
      [-room.corridor.halfWidth, room.corridor.z],
      [bathEdge.u, room.corridor.z],
      [bathEdge.u, edgeZ],
      [-ring.halfWidth(bathEdge.v), edgeZ],
    ],
    ...(cupola && {
      cupola: {
        x: SUITE.cupola.u,
        z: z(SUITE.cupola.v),
        radius: SUITE.cupola.radius,
        centre: SUITE.cupola.centre,
      },
    }),
    spots: [
      { id: 'window', label: 'Window', view: lookAt(eye, [0, 1.25, room.window.z]) },
      {
        id: 'beds',
        label: twin ? 'Beds' : 'Bed',
        view: lookAt(eye, [twin ? -SUITE.beds.singleU : SUITE.beds.doubleU, 0.4, bedZ]),
      },
      { id: 'table', label: 'Table', view: lookAt(eye, [tableU, 0.7, z(table.v)]) },
      ...(cupola
        ? [
            {
              id: 'cupola',
              label: 'Cupola',
              view: lookAt(eye, [SUITE.cupola.u, -0.2, z(SUITE.cupola.v)]),
            },
          ]
        : []),
      { id: 'bath', label: 'Bath', view: lookAt(eye, [-1.5, 1.0, z(0.7)]) },
      {
        id: 'wardrobes',
        label: 'Wardrobes',
        view: lookAt(eye, [wardrobes.u[0], 1.1, z(wardrobes.v)]),
      },
    ],
  };
}

export function cabinModel(cabin: PlannedCabin, options: CabinOptions): CabinModel {
  if (cabin === 'meridian') return MERIDIAN;
  if (cabin === 'aurora') return aurora();
  return suite(options);
}
