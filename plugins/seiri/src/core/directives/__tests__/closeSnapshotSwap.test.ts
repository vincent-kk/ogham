import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';

import { listDirectoryIfExistsSync, portableJoin } from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { closeRetrospective } from '../utils/closeRetrospective.js';

let root: string;
let directory: string;
const through = '2026-05-06T00:00:00.000Z';

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-swap-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    portableJoin(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `principles.md`',
  );
  writeFileSync(portableJoin(directory, 'principles.md'), '- [agent] now\n');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Names in the set directory that belong to the snapshot swap. */
function snapshotEntries(): string[] {
  return listDirectoryIfExistsSync(directory).filter((name) =>
    name.startsWith('.snapshot'),
  );
}

it('leaves only the current snapshot when .snapshot and .snapshot.prev both exist', () => {
  for (const name of ['.snapshot', '.snapshot.prev']) {
    mkdirSync(portableJoin(directory, name));
    writeFileSync(portableJoin(directory, name, 'principles.md'), `old ${name}`);
  }
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
  });
  expect(snapshotEntries()).toEqual(['.snapshot']);
  expect(
    readFileSync(portableJoin(directory, '.snapshot', 'principles.md'), 'utf8'),
  ).toBe('- [agent] now\n');
});

it.skipIf(process.platform === 'win32')(
  'does not follow a symbolic link at .snapshot or .snapshot.tmp',
  () => {
    const outside = portableJoin(root, 'outside');
    mkdirSync(outside);
    writeFileSync(portableJoin(outside, 'principles.md'), 'untouched');
    symlinkSync(outside, portableJoin(directory, '.snapshot'));
    symlinkSync(outside, portableJoin(directory, '.snapshot.tmp'));
    expect(closeRetrospective(root, 'flow', through)).toMatchObject({
      closed: true,
    });
    expect(readFileSync(portableJoin(outside, 'principles.md'), 'utf8')).toBe(
      'untouched',
    );
    expect(listDirectoryIfExistsSync(outside)).toEqual(['principles.md']);
    expect(existsSync(portableJoin(directory, '.snapshot', 'index.md'))).toBe(
      true,
    );
    expect(snapshotEntries()).toEqual(['.snapshot']);
  },
);
