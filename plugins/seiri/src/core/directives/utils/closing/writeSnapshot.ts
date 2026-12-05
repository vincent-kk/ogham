import { lstatSync, renameSync, rmSync } from 'node:fs';

import { portableJoin } from '@ogham/cross-platform';

import { DIRECTIVE_SNAPSHOT_DIR } from '../../../../constants/directives.js';

import { copySetFiles } from './utils/copySetFiles.js';

/**
 * Replace the set's snapshot with a copy of its current documents; the caller holds the set's binding lock, which is not re-entrant, so nothing here takes it.
 * @param directory Validated set directory.
 * @throws When a copy or a rename fails. A failed final rename puts the previous snapshot back; a failed copy leaves the previous snapshot in place and a partial `.snapshot.tmp/` that the next call removes.
 */
export function writeSnapshot(directory: string): void {
  const live = portableJoin(directory, DIRECTIVE_SNAPSHOT_DIR);
  const staging = `${live}.tmp`;
  const previous = `${live}.prev`;
  const hasLive = isPresent(live);
  rmSync(staging, { recursive: true, force: true });
  if (hasLive) rmSync(previous, { recursive: true, force: true });
  copySetFiles(directory, staging);
  if (hasLive) renameSync(live, previous);
  try {
    renameSync(staging, live);
  } catch (error) {
    if (hasLive) renameSync(previous, live);
    throw error;
  }
  rmSync(previous, { recursive: true, force: true });
}

/** Whether anything, including a link, exists at the path. */
function isPresent(path: string): boolean {
  return lstatSync(path, { throwIfNoEntry: false }) !== undefined;
}
