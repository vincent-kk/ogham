import { realpathSync } from 'node:fs';
import { basename, dirname } from 'node:path';

import { samePath } from '@ogham/cross-platform';

/**
 * Decide whether two policy file paths name the same file.
 *
 * @param a - First absolute file path.
 * @param b - Second absolute file path.
 * @returns True when the paths match, or when the file names match and both
 *   parent directories exist with the same real location (a symbolic link counts).
 */
export function isSameFile(a: string, b: string): boolean {
  if (samePath(a, b)) return true;
  try {
    return (
      basename(a) === basename(b) &&
      realpathSync(dirname(a)) === realpathSync(dirname(b))
    );
  } catch {
    return false;
  }
}
