/** Revision levels in ascending rank; the index is the rank. */
export const LEVELS = [
  'proofread',
  'copyedit',
  'line-edit',
  'rewrite',
] as const;

/** Level a fresh configuration starts on. */
export const DEFAULT_LEVEL = 'copyedit';

/** Prefix that turns a level name into the manifest key of its rule line. */
export const LEVEL_KEY_PREFIX = 'level-';
