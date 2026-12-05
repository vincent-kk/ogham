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

import {
  ensureDirectorySync,
  portableJoin,
  writeFileAtomicallySync,
} from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { closeRetrospective } from '../utils/closeRetrospective.js';

let root: string;
let directory: string;
let notepad: string;
let history: string;
const through = '2026-05-06T00:00:00.000Z';
const before = '2026-05-05T00:00:00.000Z';
const after = '2026-05-07T00:00:00.000Z';

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-close-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  notepad = portableJoin(directory, 'notepad.jsonl');
  history = portableJoin(directory, 'history.jsonl');
  ensureDirectorySync(directory);
  writeFileAtomicallySync(
    portableJoin(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl`',
  );
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** One notepad line with the given time. */
function noteAt(at: string, text = 'note'): string {
  return JSON.stringify({ at, text });
}

/** `count` history lines of exactly 511 bytes (512 with the line break); `kindOf` picks each line's kind. */
function historyLines(
  count: number,
  kindOf: (index: number) => string | undefined,
): string[] {
  return Array.from({ length: count }, (_, index) => {
    const kind = kindOf(index);
    const base = JSON.stringify({ kind, text: '' }).length;
    const text = String(index)
      .padStart(3, '0')
      .padEnd(511 - base, 'x');
    return JSON.stringify({ kind, text });
  });
}

/** Write lines the way the runtime does, one per line with a closing line break. */
function writeLines(path: string, lines: string[]): void {
  writeFileSync(path, `${lines.join('\n')}\n`);
}

/** Lines of a log file. */
function readLines(path: string): string[] {
  return readFileSync(path, 'utf8').trimEnd().split('\n');
}

it('closes although the notepad and the history exceed their limits', () => {
  writeLines(
    notepad,
    Array.from({ length: 100 }, () => noteAt(before, 'n'.repeat(100))),
  );
  writeLines(
    history,
    historyLines(70, () => 'event'),
  );
  const result = closeRetrospective(root, 'flow', through);
  expect(result).toEqual({
    closed: true,
    clearedNotepadLines: 100,
    notepadLines: 0,
    droppedHistoryLines: 38,
  });
  expect(readFileSync(notepad, 'utf8')).toBe('');
  expect(readLines(history)).toHaveLength(32);
});

it('keeps lines after through, lines at the wrong format and lines that are not JSON', () => {
  const kept = [
    noteAt(after),
    'not json',
    JSON.stringify({ text: 'no time' }),
    JSON.stringify({ at: '2026-02-30T00:00:00.000Z', text: 'impossible' }),
    JSON.stringify({ at: '2026-05-05', text: 'short form' }),
    '[1,2]',
  ];
  writeLines(notepad, [noteAt(before), noteAt(through), ...kept]);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
    clearedNotepadLines: 2,
    notepadLines: kept.length,
  });
  expect(readLines(notepad)).toEqual(kept);
});

it('keeps an emptied notepad as an empty file and skips a missing one', () => {
  writeLines(notepad, [noteAt(before)]);
  closeRetrospective(root, 'flow', through);
  expect(readFileSync(notepad, 'utf8')).toBe('');
  rmSync(notepad);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
    notepadLines: 0,
  });
  expect(() => readFileSync(notepad)).toThrow();
});

it('does not rewrite a file when nothing is removed and drops blank lines when it does', () => {
  writeFileSync(notepad, `${noteAt(after)}\n\n  \n`);
  closeRetrospective(root, 'flow', through);
  expect(readFileSync(notepad, 'utf8')).toBe(`${noteAt(after)}\n\n  \n`);
  writeFileSync(notepad, `${noteAt(before)}\n\n${noteAt(after)}\n\n`);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    clearedNotepadLines: 1,
    notepadLines: 1,
  });
  expect(readFileSync(notepad, 'utf8')).toBe(`${noteAt(after)}\n`);
});

it('leaves a history of exactly 32,768 bytes untouched', () => {
  const lines = historyLines(64, () => 'event');
  writeLines(history, lines);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    droppedHistoryLines: 0,
  });
  expect(readLines(history)).toEqual(lines);
});

it('cuts a history one line over 32,768 bytes down to 16,384 bytes, oldest first', () => {
  const lines = historyLines(65, () => 'event');
  writeLines(history, lines);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    droppedHistoryLines: 33,
  });
  expect(readLines(history)).toEqual(lines.slice(33));
  expect(Buffer.byteLength(readFileSync(history, 'utf8'))).toBe(16384);
});

it('drops events, missing and unknown kinds and non-JSON lines before decisions, and keeps order', () => {
  const lines = historyLines(65, () => 'decision');
  lines[10] = historyLines(65, () => 'note')[10] ?? '';
  lines[20] = historyLines(65, () => undefined)[20] ?? '';
  lines[30] = 'z'.repeat(511);
  lines[40] = historyLines(65, () => 'event')[40] ?? '';
  writeLines(history, lines);
  closeRetrospective(root, 'flow', through);
  const decisions = lines.filter(
    (_, index) => ![10, 20, 30, 40].includes(index),
  );
  expect(readLines(history)).toEqual(decisions.slice(decisions.length - 32));
});

it('drops removals and abandoned work only after the lower kinds are gone', () => {
  const lines = historyLines(
    65,
    (index) => ['removal', 'abandoned', 'event'][index % 3],
  );
  writeLines(history, lines);
  closeRetrospective(root, 'flow', through);
  const kept = readLines(history);
  expect(kept).toHaveLength(32);
  expect(kept.some((line) => line.includes('"kind":"event"'))).toBe(false);
  expect(kept).toEqual(lines.filter((line) => kept.includes(line)));
});

it('changes nothing and returns the violations when a document other than the records is faulty', () => {
  writeFileSync(portableJoin(directory, 'principles.md'), '- a rule\n');
  writeLines(notepad, [noteAt(before)]);
  const result = closeRetrospective(root, 'flow', through);
  expect(result).toMatchObject({ closed: false, displacedUserRules: [] });
  expect(result).toHaveProperty(
    'violations',
    expect.arrayContaining([
      expect.objectContaining({ file: 'principles.md', problem: 'untagged' }),
    ]),
  );
  expect(readLines(notepad)).toEqual([noteAt(before)]);
  expect(existsSync(portableJoin(directory, '.snapshot'))).toBe(false);
});

it('does not let a bad line in a record block the close', () => {
  writeFileSync(notepad, `${noteAt(before)}\nnot json\n`);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
    clearedNotepadLines: 1,
    notepadLines: 1,
  });
});

it('throws and changes nothing while the set lock is held', () => {
  writeLines(notepad, [noteAt(before)]);
  ensureDirectorySync(portableJoin(directory, 'binding.lock'));
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(/lock/);
  expect(readLines(notepad)).toEqual([noteAt(before)]);
  expect(existsSync(portableJoin(directory, '.snapshot'))).toBe(false);
});

it('throws and changes nothing when the history is a symbolic link', () => {
  const target = portableJoin(root, 'outside.jsonl');
  writeFileSync(target, 'untouched');
  symlinkSync(target, history);
  writeLines(notepad, [noteAt(before)]);
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(
    /regular file/,
  );
  expect(readFileSync(target, 'utf8')).toBe('untouched');
  expect(readLines(notepad)).toEqual([noteAt(before)]);
  expect(existsSync(portableJoin(directory, '.snapshot'))).toBe(false);
});

it('throws and changes nothing when the notepad is a symbolic link or a directory', () => {
  const target = portableJoin(root, 'outside.jsonl');
  writeLines(target, [noteAt(before)]);
  symlinkSync(target, notepad);
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(
    /regular file/,
  );
  expect(readLines(target)).toEqual([noteAt(before)]);
  rmSync(notepad);
  mkdirSync(notepad);
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(
    /regular file/,
  );
});

it('throws for a set without an entry document and for a missing set', () => {
  rmSync(portableJoin(directory, 'index.md'));
  writeFileSync(portableJoin(directory, 'focus.md'), 'focus');
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(/index\.md/);
  expect(() => closeRetrospective(root, 'absent', through)).toThrow(
    /does not exist/,
  );
});

it('rewrites a history that is over its limit only through blank lines and CRLF', () => {
  const lines = historyLines(60, () => 'decision');
  writeFileSync(history, `${lines.join('\r\n')}\r\n${'\r\n'.repeat(3000)}`);
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
    droppedHistoryLines: 0,
  });
  expect(readFileSync(history, 'utf8')).toBe(`${lines.join('\n')}\n`);
});
