export const MODULE_IDS = ['ring', 'core', 'cupola', 'arrays', 'dock'] as const;
export type ModuleId = (typeof MODULE_IDS)[number];

export interface StationModule {
  id: ModuleId;
  name: string;
  /** One line of real-sounding engineering detail. */
  spec: string;
  body: string;
  /** Orientation (radians) that turns this module towards the viewer. */
  view: { yaw: number; pitch: number };
}

export const MODULES: readonly StationModule[] = [
  {
    id: 'ring',
    name: 'Habitation ring',
    spec: 'Ø 34 m · 4 rpm · 0.3 g',
    body: 'Twelve cabins on a ring that turns four times a minute, enough for a floor, a bed and a shower that behaves.',
    view: { yaw: 0.5, pitch: 0.35 },
  },
  {
    id: 'core',
    name: 'Core module',
    spec: '48 m long · galley, lounge, open module',
    body: 'The spine of the station. Meals, the library, and a padded module where you can float freely.',
    view: { yaw: 1.6, pitch: 0.12 },
  },
  {
    id: 'cupola',
    name: 'Cupola',
    spec: '7 panes · always facing nadir',
    body: 'The observation dome at the bottom of the core, pointed at the Earth for the whole week.',
    view: { yaw: 0.9, pitch: -0.75 },
  },
  {
    id: 'arrays',
    name: 'Solar arrays',
    spec: '1,100 m² · 240 kW at orbital noon',
    body: 'Two wings that track the Sun and keep the station quiet: no engines run while guests are aboard.',
    view: { yaw: 0.15, pitch: 0.55 },
  },
  {
    id: 'dock',
    name: 'Docking port',
    spec: 'Soft capture · one vehicle at a time',
    body: 'Where your crew vehicle arrives on day one and leaves seven nights later.',
    view: { yaw: 2.4, pitch: 0.85 },
  },
];

export const DEFAULT_VIEW = { yaw: 0.6, pitch: 0.28 } as const;
