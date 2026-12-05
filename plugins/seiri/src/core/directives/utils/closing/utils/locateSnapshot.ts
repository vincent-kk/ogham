import { lstatSync } from 'node:fs';

import { portableJoin } from '@ogham/cross-platform';

import { DIRECTIVE_SNAPSHOT_DIR } from '../../../../../constants/directives.js';

/**
 * Find the directory that holds a set's last snapshot.
 * @param directory Validated set directory.
 * @returns The `.snapshot/` directory, or `.snapshot.prev/` when `.snapshot/` is not a directory, or undefined when neither is. Links are not directories.
 */
export function locateSnapshot(directory: string): string | undefined {
  return [DIRECTIVE_SNAPSHOT_DIR, `${DIRECTIVE_SNAPSHOT_DIR}.prev`]
    .map((name) => portableJoin(directory, name))
    .find((path) => lstatSync(path, { throwIfNoEntry: false })?.isDirectory());
}
