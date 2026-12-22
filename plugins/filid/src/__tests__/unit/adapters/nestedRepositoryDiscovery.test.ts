import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { ecmascriptStructureAdapter } from '../../../adapters/ecmascript/index.js';

const roots: string[] = [];

/**
 * Create a throwaway project root outside the repository.
 * @returns Absolute path of the created root.
 */
function project(): string {
  const root = mkdtempSync(join(tmpdir(), 'filid-nested-repo-'));
  roots.push(root);
  return root;
}

/**
 * Write a file, creating parent directories.
 * @param root Project root.
 * @param relativePath POSIX path below the root.
 * @param content File contents.
 */
function write(root: string, relativePath: string, content = ''): void {
  const path = join(root, relativePath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf8');
}

afterEach(() => {
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe('source discovery of nested repositories', () => {
  it('skips a directory whose .git is a file', async () => {
    const root = project();
    write(root, 'nested/.git', 'gitdir: /elsewhere');
    write(root, 'nested/src/a.ts', 'export const a = 1;');
    write(root, 'kept/b.ts', 'export const b = 1;');

    const files = await ecmascriptStructureAdapter.discoverSourceFiles(root);

    expect(files).toEqual([join(root, 'kept/b.ts')]);
  });

  it('skips a directory whose .git is a directory', async () => {
    const root = project();
    write(root, 'nested/.git/HEAD', 'ref: refs/heads/main');
    write(root, 'nested/src/a.ts', 'export const a = 1;');
    write(root, 'kept/b.ts', 'export const b = 1;');

    const files = await ecmascriptStructureAdapter.discoverSourceFiles(root);

    expect(files).toEqual([join(root, 'kept/b.ts')]);
  });

  it('reports a link into a nested repository and not one into walked source', async () => {
    const root = project();
    write(root, 'vendor/.git', 'gitdir: /elsewhere');
    write(root, 'vendor/lib/a.ts', 'export const a = 1;');
    write(root, 'src/lib/b.ts', 'export const b = 1;');
    symlinkSync(join(root, 'vendor/lib'), join(root, 'src/shared'), 'dir');
    symlinkSync(join(root, 'src/lib'), join(root, 'src/walked'), 'dir');

    const tree = await ecmascriptStructureAdapter.discoverSourceTree?.(root);

    expect(tree).toEqual({
      files: [join(root, 'src/lib/b.ts')],
      unfollowedLinks: [join(root, 'src/shared')],
    });
  });

  it('keeps the root files when the root itself has a .git entry', async () => {
    const root = project();
    write(root, '.git/HEAD', 'ref: refs/heads/main');
    write(root, 'src/a.ts', 'export const a = 1;');

    const files = await ecmascriptStructureAdapter.discoverSourceFiles(root);

    expect(files).toEqual([join(root, 'src/a.ts')]);
  });
});
