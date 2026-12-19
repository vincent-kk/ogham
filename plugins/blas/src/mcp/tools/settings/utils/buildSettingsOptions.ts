import { LEVELS, LEVEL_KEY_PREFIX } from '../../../../constants/levels.js';
import type { RuleManifest } from '../../../../types/manifest.js';
import type { SettingsOptions } from '../types/settingsContract.js';

/**
 * List the levels and tastes the settings page offers.
 *
 * @param manifest - Validated manifest; it holds one level line per declared level.
 * @returns Levels in rank order and tastes in manifest order, each with the
 *   title and description of its rule line.
 */
export function buildSettingsOptions(manifest: RuleManifest): SettingsOptions {
  return {
    levels: LEVELS.flatMap((value) =>
      manifest.lines
        .filter((line) => line.key === LEVEL_KEY_PREFIX + value)
        .map(({ title, description }) => ({ value, title, description })),
    ),
    tastes: manifest.lines
      .filter((line) => line.kind === 'taste')
      .map(({ key, title, description, minLevel }) => ({
        key,
        title,
        description,
        minLevel: minLevel ?? null,
      })),
  };
}
