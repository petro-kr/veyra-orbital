/**
 * Domain constants shared by the web app and the API.
 * Keep ids stable: they are stored in the database.
 */

export const MISSION_TIERS = ['horizon', 'apogee', 'zenith'] as const;
export type MissionTier = (typeof MISSION_TIERS)[number];

export const CABIN_TYPES = ['meridian', 'aurora', 'cupola-suite'] as const;
export type CabinType = (typeof CABIN_TYPES)[number];

/** Every stay is seven nights in orbit. */
export const STAY_NIGHTS = 7;

/** First commercial flights depart in 2031. */
export const FIRST_FLIGHT_YEAR = 2031;
