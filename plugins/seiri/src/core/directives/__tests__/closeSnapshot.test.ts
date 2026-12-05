import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

import {
  ensureDirectorySync,
  listDirectoryIfExistsSync,
  portableDirname,
  portableJoin,
  readUtf8FileIfExistsSync,
} from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { closeRetrospective } from '../utils/closeRetrospective.js';
import { inspectDirectiveSet } from '../utils/inspectDirectiveSet.js';
import { summarizeDirectiveSet } from '../utils/summarizeDirectiveSet.js';

let root: string;
let directory: string;
const through = '2026-05-06T00:00:00.000Z';
const note = JSON.stringify({ at: '2026-05-05T00:00:00.000Z', text: 'note' });
const base = '`notepad.jsonl` `history.jsonl` `principles.md`';
const entry = base;

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-snapshot-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  ensureDirectorySync(directory);
  write('index.md', entry);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Write a file of the set, creating its directories. */
function write(name: string, text: string): void {
  const path = portableJoin(directory, `./${name}`);
  ensureDirectorySync(portableDirname(path));
  writeFileSync(path, text);
}

/** Rewrite the entry document so that it also names the given files. */
function name(...files: string[]): void {
  write('index.md', [base, ...files.map((file) => `\`${file}\``)].join(' '));
}

/** Text of a file of the set; undefined when absent. */
function read(name: string): string | undefined {
  return (
    readUtf8FileIfExistsSync(portableJoin(directory, `./${name}`)) ?? undefined
  );
}

/** Names in the set directory that belong to the snapshot swap. */
function snapshotEntries(): string[] {
  return listDirectoryIfExistsSync(directory).filter((name) =>
    name.startsWith('.snapshot'),
  );
}

/** Close the set, optionally with the user's confirmation. */
function close(userConfirmed?: boolean) {
  return closeRetrospective(root, 'flow', through, userConfirmed);
}

it('creates the snapshot at the first close and replaces it at the next', () => {
  write('principles.md', '- [agent] first\n');
  write('notepad.jsonl', `${note}\n`);
  write('history.jsonl', `${note}\n`);
  expect(close()).toMatchObject({ closed: true });
  expect(read('.snapshot/principles.md')).toBe('- [agent] first\n');
  expect(read('.snapshot/index.md')).toBe(entry);
  expect(read('.snapshot/notepad.jsonl')).toBeUndefined();
  expect(read('.snapshot/history.jsonl')).toBeUndefined();
  write('principles.md', '- [agent] second\n');
  expect(close()).toMatchObject({ closed: true });
  expect(read('.snapshot/principles.md')).toBe('- [agent] second\n');
  expect(snapshotEntries()).toEqual(['.snapshot']);
});

it('drops the copy of a document that was deleted before the next close', () => {
  write('extra.md', 'extra');
  name('extra.md');
  close();
  expect(read('.snapshot/extra.md')).toBe('extra');
  rmSync(portableJoin(directory, 'extra.md'));
  name();
  close();
  expect(read('.snapshot/extra.md')).toBeUndefined();
});

it('keeps the relative paths of nested documents', () => {
  write('notes/deep.md', 'deep');
  name('notes/deep.md');
  close();
  expect(read('.snapshot/notes/deep.md')).toBe('deep');
});

it('keeps the snapshot out of the inspection and the summary', () => {
  write('principles.md', '- [user] rule\n');
  close();
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([]);
  const summary = summarizeDirectiveSet(root, 'flow');
  expect(summary?.files).toEqual(['index.md', 'principles.md']);
  expect(summary?.bytes).toBe(
    Buffer.byteLength(entry) + Buffer.byteLength('- [user] rule\n'),
  );
});

it('reports a user rule that was deleted', () => {
  write('principles.md', '- [user] keep this\n- [user] and this\n');
  close();
  write('principles.md', '- [user] and this\n');
  expect(close()).toEqual({
    closed: false,
    violations: [],
    displacedUserRules: ['[user] keep this'],
  });
});

it('reports a user rule that was reworded as its snapshot content', () => {
  write('principles.md', '  - [user] keep this  \n');
  close();
  write('principles.md', '- [user] keep this, mostly\n');
  expect(close()).toMatchObject({
    closed: false,
    displacedUserRules: ['[user] keep this'],
  });
});

it('accepts a user rule that moved to another document', () => {
  write('principles.md', '- [user] keep this\n');
  close();
  write('principles.md', '- [agent] other\n');
  write('extra.md', '- [user] keep this\n');
  name('extra.md');
  expect(close()).toMatchObject({ closed: true });
});

it('compares repeated lines by how often they occur', () => {
  write('principles.md', '- [user] same\n- [user] same\n');
  close();
  write('principles.md', '- [user] same\n');
  expect(close()).toMatchObject({
    closed: false,
    displacedUserRules: ['[user] same'],
  });
  write('extra.md', '- [user] same\n');
  name('extra.md');
  expect(close()).toMatchObject({ closed: true });
});

it('lets the user confirm a displaced rule and then protects the new state', () => {
  write('principles.md', '- [user] keep this\n');
  close();
  write('principles.md', '- [agent] other\n');
  expect(close(true)).toMatchObject({ closed: true });
  expect(read('.snapshot/principles.md')).toBe('- [agent] other\n');
  expect(close()).toMatchObject({ closed: true });
});

it('does not let the user confirmation waive a blocking violation', () => {
  write('principles.md', '- [user] keep this\n');
  close();
  write('principles.md', '- untagged\n');
  expect(close(true)).toMatchObject({
    closed: false,
    violations: [expect.objectContaining({ problem: 'untagged' })],
    displacedUserRules: ['[user] keep this'],
  });
});

it('closes without a comparison when no snapshot exists yet', () => {
  write('principles.md', '- [user] rule\n');
  expect(read('.snapshot/index.md')).toBeUndefined();
  expect(close()).toMatchObject({ closed: true });
  expect(read('.snapshot/index.md')).toBe(entry);
});

it('changes nothing when it rejects the close', () => {
  write('principles.md', '- [user] keep this\n');
  close();
  write('principles.md', '- [agent] other\n');
  write('notepad.jsonl', `${note}\n`);
  write('history.jsonl', `${note}\n`);
  expect(close()).toMatchObject({ closed: false });
  expect(read('notepad.jsonl')).toBe(`${note}\n`);
  expect(read('history.jsonl')).toBe(`${note}\n`);
  expect(read('.snapshot/principles.md')).toBe('- [user] keep this\n');
  expect(snapshotEntries()).toEqual(['.snapshot']);
});

it('reads .snapshot.prev when .snapshot is missing and removes it after the swap', () => {
  write('principles.md', '- [user] keep this\n');
  write('.snapshot.prev/principles.md', '- [user] from prev\n');
  expect(close()).toMatchObject({
    closed: false,
    displacedUserRules: ['[user] from prev'],
  });
  expect(read('.snapshot.prev/principles.md')).toBe('- [user] from prev\n');
  expect(close(true)).toMatchObject({ closed: true });
  expect(read('.snapshot/principles.md')).toBe('- [user] keep this\n');
  expect(snapshotEntries()).toEqual(['.snapshot']);
});

it('ignores user rules inside fenced code blocks', () => {
  write('principles.md', '```\n- [user] example\n```\n- [agent] real\n');
  close();
  write('principles.md', '- [agent] real\n');
  expect(close()).toMatchObject({ closed: true });
});

it('does not count a renumbered or re-bulleted user rule as displaced', () => {
  write('principles.md', '1. [user] a\n2. [user] b\n');
  close();
  write('principles.md', '* [user] b\n7. [user] a\n');
  expect(close()).toMatchObject({ closed: true });
});

it.skipIf(process.platform === 'win32')(
  'throws and leaves the notepad untouched when the snapshot copy fails',
  () => {
    write('data.json', '{}');
    name('data.json');
    write('notepad.jsonl', `${note}\n`);
    const path = portableJoin(directory, 'data.json');
    chmodSync(path, 0o000);
    try {
      expect(() => close()).toThrow();
      expect(read('notepad.jsonl')).toBe(`${note}\n`);
    } finally {
      chmodSync(path, 0o644);
    }
  },
);
