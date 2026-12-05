import { lstatSync } from 'node:fs';

import { readUtf8FileIfExistsSync } from '@ogham/cross-platform';

/**
 * Read the nonblank lines of a log that must be a regular file, without following a link.
 * @param path Log file path.
 * @returns The nonblank lines in file order; undefined when the file is absent.
 * @throws When the path is a link, a directory or another non-regular entry, and for read failures such as denied access.
 */
export function readRegularLog(path: string): string[] | undefined {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return undefined;
  if (!stat.isFile()) throw new Error('Directive log is not a regular file');
  return (readUtf8FileIfExistsSync(path) ?? '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');
}
