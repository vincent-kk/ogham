import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
  const root = mkdtempSync(join(tmpdir(), 'filid-substitution-'));
  roots.push(root);
  return root;
}

/**
 * Write a file, creating parent directories.
 * @param root Project root.
 * @param relativePath POSIX path below the root.
 * @param content File contents.
 */
function write(root: string, relativePath: string, content: string): void {
  const path = join(root, relativePath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf8');
}

/**
 * Ask the adapter for the substitution declarations of a root.
 * @param root Project root.
 * @returns The reported absolute paths.
 */
async function declarationsOf(root: string): Promise<string[]> {
  return (
    (await ecmascriptStructureAdapter.findSubstitutionDeclarations?.(root)) ??
    []
  );
}

afterEach(() => {
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe('ecmascript adapter reports specifier substitution declarations', () => {
  it('reports a tsconfig.json that declares paths', async () => {
    const root = project();
    write(
      root,
      'tsconfig.json',
      '{"compilerOptions":{"paths":{"@/*":["src/*"]}}}',
    );

    expect(await declarationsOf(root)).toEqual([join(root, 'tsconfig.json')]);
  });

  it('reads a file with comments and trailing commas', async () => {
    const root = project();
    write(
      root,
      'tsconfig.json',
      `{
  // line comment
  "compilerOptions": {
    /* block comment */
    "paths": { "@/*": ["src/*",], },
  },
}`,
    );

    expect(await declarationsOf(root)).toEqual([join(root, 'tsconfig.json')]);
  });

  it('reads a file that starts with a byte order mark', async () => {
    const root = project();
    write(
      root,
      'tsconfig.json',
      '\u{FEFF}{"compilerOptions":{"paths":{"@/*":["src/*"]}}}',
    );

    expect(await declarationsOf(root)).toEqual([join(root, 'tsconfig.json')]);
  });

  it('does not report a file that only extends another', async () => {
    const root = project();
    write(root, 'tsconfig.json', '{"extends":"./base.json"}');

    expect(await declarationsOf(root)).toEqual([]);
  });

  it('does not report an empty paths object', async () => {
    const root = project();
    write(root, 'tsconfig.json', '{"compilerOptions":{"paths":{}}}');

    expect(await declarationsOf(root)).toEqual([]);
  });

  it('reports nothing when no configuration file exists', async () => {
    expect(await declarationsOf(project())).toEqual([]);
  });

  it('reports a jsconfig.json that declares paths', async () => {
    const root = project();
    write(
      root,
      'jsconfig.json',
      '{"compilerOptions":{"paths":{"~/*":["lib/*"]}}}',
    );

    expect(await declarationsOf(root)).toEqual([join(root, 'jsconfig.json')]);
  });

  it('keeps // inside a string value', async () => {
    const root = project();
    write(
      root,
      'tsconfig.json',
      '{"$schema":"https://json.schemastore.org/tsconfig","compilerOptions":{"paths":{"@/*":["src/*"]}}}',
    );

    expect(await declarationsOf(root)).toEqual([join(root, 'tsconfig.json')]);
  });

  it('does not look below the project root', async () => {
    const root = project();
    write(
      root,
      'packages/a/tsconfig.json',
      '{"compilerOptions":{"paths":{"@/*":["src/*"]}}}',
    );

    expect(await declarationsOf(root)).toEqual([]);
  });
});
