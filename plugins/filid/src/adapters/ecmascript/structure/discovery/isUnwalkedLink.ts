import { realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative } from 'node:path';

import { isRepositoryRoot } from '../../../../lib/isRepositoryRoot.js';

/** Whether a real directory below the root sits in, or is, a nested repository. */
function isInNestedRepository(realRoot: string, directory: string): boolean {
  for (let path = directory; path !== realRoot; path = dirname(path))
    if (isRepositoryRoot(path)) return true;
  return false;
}

/**
 * Whether a symbolic link leads to a directory or a source file the walk never reads.
 * @param realRoot Project root with its links followed; the caller resolves it once per walk.
 * @param linkPath Absolute path of the link.
 * @param namesSource Whether the link's own name carries a source extension.
 * @returns True when the link resolves outside the root's real location, or
 *   into a nested repository inside it, to a directory, or to a file while
 *   `namesSource`; false for a dangling link or a loop, which hold nothing to
 *   analyze.
 */
export function isUnwalkedLink(
  realRoot: string,
  linkPath: string,
  namesSource: boolean,
): boolean {
  let target: string;
  let isDirectory: boolean;
  try {
    isDirectory = statSync(linkPath).isDirectory();
    if (!isDirectory && !namesSource) return false;
    target = realpathSync(linkPath);
  } catch {
    return false;
  }
  const fromRoot = relative(realRoot, target);
  if (fromRoot.startsWith('..') || isAbsolute(fromRoot)) return true;
  return isInNestedRepository(realRoot, isDirectory ? target : dirname(target));
}
