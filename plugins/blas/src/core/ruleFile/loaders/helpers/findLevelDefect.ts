import { LEVELS, LEVEL_KEY_PREFIX } from '../../../../constants/levels.js';
import type { RuleLine } from '../../../../types/manifest.js';

/**
 * Check that the level lines match the declared levels exactly.
 *
 * @param lines - Manifest lines in deploy order.
 * @returns A description of the first defect (a level line outside the declared
 *   revise levels, or a declared level without a line), or null when none.
 */
export function findLevelDefect(lines: readonly RuleLine[]): string | null {
  const wanted = new Set<string>(
    LEVELS.map((level) => LEVEL_KEY_PREFIX + level),
  );
  const levels = lines.filter((line) => line.kind === 'level');
  const stray = levels.find(
    (line) => !wanted.has(line.key) || line.scope !== 'revise',
  );
  if (stray)
    return `has level line "${stray.key}" outside the declared revise levels`;
  const missing = [...wanted].find(
    (key) => !levels.some((line) => line.key === key),
  );
  return missing ? `is missing level line "${missing}"` : null;
}
