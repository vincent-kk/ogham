/**
 * @file isRepositoryRoot.ts
 * @description Does a directory root a repository of its own? A `.git` entry,
 * whether a directory (clone) or a file (worktree, submodule), says so. Tree
 * scan and source discovery share this predicate so both skip nested
 * repositories alike.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Whether a directory holds a `.git` entry of either kind.
 * @param directoryPath Absolute path of the directory to test.
 * @returns True when `.git` exists directly inside the directory.
 */
export function isRepositoryRoot(directoryPath: string): boolean {
  return existsSync(join(directoryPath, '.git'));
}
