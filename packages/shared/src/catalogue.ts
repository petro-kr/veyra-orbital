import { type CabinType, type MissionTier } from './domain.js';

/**
 * What Veyra sells: cabins and mission tiers. The landing page and the
 * reservation flow both read from here, so names and numbers never drift.
 */

export interface Cabin {
  id: CabinType;
  name: string;
  /** Floor area, m². */
  area: number;
  guests: number;
  summary: string;
}

export const CABINS: readonly Cabin[] = [
  {
    id: 'meridian',
    name: 'Meridian',
    area: 9,
    guests: 1,
    summary: 'A single cabin on the outer ring with a full-height window to the Earth.',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    area: 12,
    guests: 2,
    summary: 'For two. A wider window, a fold-away desk and a second sleeping alcove.',
  },
  {
    id: 'cupola-suite',
    name: 'Cupola Suite',
    area: 18,
    guests: 2,
    summary: 'The two end cabins, each with a private seven-pane cupola under the floor.',
  },
];

export interface Mission {
  id: MissionTier;
  name: string;
  /** Price per guest, US dollars. */
  price: number;
  tagline: string;
  cabin: CabinType;
  includes: readonly string[];
  /** The tier the page recommends; there is exactly one. */
  featured?: true;
}

export const MISSIONS: readonly Mission[] = [
  {
    id: 'horizon',
    name: 'Horizon',
    price: 1_450_000,
    tagline: 'The essential week in orbit.',
    cabin: 'meridian',
    includes: [
      'Seven nights in a Meridian cabin',
      'Six weeks of preparation in Lisbon',
      'Shared cupola sessions, twice a day',
      'Return flight and medical follow-up',
    ],
  },
  {
    id: 'apogee',
    name: 'Apogee',
    price: 2_100_000,
    tagline: 'More room, more window, more time at the glass.',
    cabin: 'aurora',
    featured: true,
    includes: [
      'Seven nights in an Aurora cabin',
      'Private cupola hour at every sunrise you choose',
      'Tasting menu by the station chef',
      'A companion seat at 20% of the fare',
    ],
  },
  {
    id: 'zenith',
    name: 'Zenith',
    price: 3_400_000,
    tagline: 'The whole sky under your floor.',
    cabin: 'cupola-suite',
    includes: [
      'Seven nights in a Cupola Suite',
      'A private cupola and a dedicated host',
      'Choose your launch window within the season',
      'Earth-observation session with the flight crew',
    ],
  },
];
