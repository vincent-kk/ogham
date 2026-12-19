import type { LEVELS } from '../constants/levels.js';

/** One revision level, drawn from the declared level list. */
export type Level = (typeof LEVELS)[number];

/** Persisted writer choices for one configuration scope. */
export interface BlasConfig {
  /** Revision level that bounds how much a revision may change. */
  level: Level;
  /** Chosen taste keys, in manifest order and without duplicates. */
  tastes: string[];
}
