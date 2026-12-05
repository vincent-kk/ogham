import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

import {
  ensureDirectorySync,
  portableJoin,
  writeFileAtomicallySync,
} from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { inspectDirectiveSet } from '../utils/inspectDirectiveSet.js';

let root: string;

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-inspect-sets-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Create a set from file contents. */
function seedSet(files: Record<string, string>): void {
  const directory = portableJoin(root, '.seiri', 'directives', 'flow');
  ensureDirectorySync(directory);
  for (const [name, body] of Object.entries(files))
    writeFileAtomicallySync(portableJoin(directory, name), body);
}

/** Text of exactly `bytes` UTF-8 bytes made of `unit`, broken into lines of at most 100 units. */
function wrapped(unit: string, bytes: number): string {
  const width = Buffer.byteLength(unit);
  let text = '';
  for (let count = 0; Buffer.byteLength(text) + width <= bytes; count += 1)
    text += count > 0 && count % 100 === 0 ? `\n${unit}` : unit;
  return text;
}

/** Principles text of exactly `bytes` ASCII bytes: list items tagged `[agent]`, each line about 100 characters. */
function taggedItems(bytes: number): string {
  const line = `- [agent] ${'x'.repeat(90)}\n`;
  let text = '';
  while (text.length + line.length <= bytes) text += line;
  const rest = bytes - text.length;
  if (rest === 0) return text;
  return rest > 10
    ? `${text}- [agent] ${'x'.repeat(rest - 10)}`
    : `${text.slice(0, -1)}${'x'.repeat(rest + 1)}`;
}

const record = (text: string) =>
  `{"at":"2026-01-01T00:00:00.000Z","text":"${text}"}`;

it('returns undefined for a set that does not exist', () => {
  expect(inspectDirectiveSet(root, 'flow')).toBeUndefined();
});

it('reports an unstructured set without violations and counts its notepad lines', () => {
  seedSet({
    'focus.md': 'x'.repeat(20000),
    'notepad.jsonl': `${record('a')}\n\n not json \n${record('b')}\n`,
  });
  expect(inspectDirectiveSet(root, 'flow')).toEqual({
    structured: false,
    violations: [],
    notepadLines: 3,
  });
});

it('reports a conforming structured set as clean with a zero notepad count', () => {
  seedSet({
    'index.md': 'See `principles.md` and `dashboard.md`. Logs: `notepad.jsonl`',
    'principles.md': taggedItems(16384),
    'dashboard.md': wrapped('y', 4096),
    'notepad.jsonl': '',
  });
  expect(inspectDirectiveSet(root, 'flow')).toEqual({
    structured: true,
    violations: [],
    notepadLines: 0,
  });
});

it('reports over_limit with the measured bytes and the limit for each limited document', () => {
  seedSet({
    'index.md': `\`principles.md\` \`dashboard.md\`\n${wrapped('z', 4096)}`,
    'principles.md': taggedItems(16385),
    'dashboard.md': wrapped('é', 4098),
  });
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([
    {
      file: 'dashboard.md',
      problem: 'over_limit',
      detail: '4098 bytes; limit 4096',
    },
    {
      file: 'index.md',
      problem: 'over_limit',
      detail: '4127 bytes; limit 4096',
    },
    {
      file: 'principles.md',
      problem: 'over_limit',
      detail: '16385 bytes; limit 16384',
    },
  ]);
});

it('reports unlisted for a set file the entry document never names, except the entry itself', () => {
  seedSet({
    'index.md': 'Only `principles.md` is described here.',
    'principles.md': 'p',
    'extra.md': 'e',
    'notes/deep.md': 'd',
  });
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([
    { file: 'extra.md', problem: 'unlisted', detail: 'not named in index.md' },
    {
      file: 'notes/deep.md',
      problem: 'unlisted',
      detail: 'not named in index.md',
    },
  ]);
});

it('reports missing for a markdown file named in a code span but absent, and ignores jsonl and plain text', () => {
  seedSet({
    'index.md':
      'Read `principles.md` and `gone.md`; write `notepad.jsonl`. Plain missing.md is prose.',
    'principles.md': 'p',
  });
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([
    { file: 'gone.md', problem: 'missing', detail: 'named in index.md' },
  ]);
});

it('does not report an absent standard document that the entry template names', () => {
  seedSet({
    'index.md':
      'Detail lives in `principles.md`; refresh `dashboard.md`; see `orchestration.md`.',
  });
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([]);
});

it('does not report a path outside the set that the entry points to', () => {
  seedSet({
    'index.md':
      'State lives in `.seiri/tasks/state/state.md`, `/abs/plan.md` and `../notes.md`.',
  });
  expect(inspectDirectiveSet(root, 'flow')?.violations).toEqual([]);
});

it('reports invalid_line with the line number for non-object log lines and skips blank lines', () => {
  seedSet({
    'index.md': 'Logs `notepad.jsonl` `history.jsonl`',
    'notepad.jsonl': `${record('ok')}\n\nnot json\n[1,2]\n${record('fine')}\n`,
    'history.jsonl': `${record('ok')}\nnull\n`,
  });
  expect(inspectDirectiveSet(root, 'flow')).toEqual({
    structured: true,
    violations: [
      { file: 'history.jsonl', problem: 'invalid_line', detail: 'line 2' },
      { file: 'notepad.jsonl', problem: 'invalid_line', detail: 'line 3' },
      { file: 'notepad.jsonl', problem: 'invalid_line', detail: 'line 4' },
    ],
    notepadLines: 4,
  });
});
