import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { writeConfig } from '../../../../core/infra/configLoader/loaders/writeConfig.js';
import type { RuntimeInput } from '../runtime.js';
import { handleRuntime } from '../runtime.js';

let root: string;
let directory: string;
let request: RuntimeInput;
const now = Date.UTC(2026, 4, 6, 7, 8, 9, 10);
const through = '2026-05-06T07:08:09.010Z';

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'seiri-close-runtime-')));
  mkdirSync(join(root, '.git'));
  writeConfig(root, 'project', { intervention: 'standard' });
  directory = join(root, '.seiri', 'directives', 'flow');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.md'), '`notepad.jsonl` `history.jsonl`');
  request = {
    action: 'directives',
    project_root: root,
    set: 'flow',
    directives_op: 'close',
    through,
  };
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Append one line through the runtime. */
function append(fields: Partial<RuntimeInput>) {
  return handleRuntime(
    { ...request, directives_op: 'append', text: 'entry', ...fields },
    now,
  );
}

it('rejects a through value that is missing or not an exact toISOString time', () => {
  for (const bad of [
    undefined,
    '',
    '2026-05-06',
    '2026-05-06T07:08:09Z',
    '2026-05-06T07:08:09.01Z',
    '2026-05-06T07:08:09.010+00:00',
    '2026-02-30T00:00:00.000Z',
    '2026-13-01T00:00:00.000Z',
  ])
    expect(() => handleRuntime({ ...request, through: bad }, now)).toThrow(
      /through/,
    );
});

it('rejects a set without an entry document and a set that does not exist', () => {
  rmSync(join(directory, 'index.md'));
  writeFileSync(join(directory, 'focus.md'), 'focus');
  expect(() => handleRuntime(request, now)).toThrow(/index\.md/);
  expect(() => handleRuntime({ ...request, set: 'absent' }, now)).toThrow(
    /does not exist/,
  );
});

it('rejects a history append without a valid kind and one that carries an origin', () => {
  expect(() => append({ log: 'history' })).toThrow(/kind/);
  expect(() => append({ log: 'history', kind: 'note' as 'event' })).toThrow(
    /kind/,
  );
  expect(() =>
    append({ log: 'history', kind: 'event', origin: 'user' }),
  ).toThrow(/origin/);
});

it('rejects a kind on a notepad append and an unknown origin', () => {
  expect(() => append({ log: 'notepad', kind: 'event' })).toThrow(/kind/);
  expect(() => append({ log: 'notepad', origin: 'bot' as 'user' })).toThrow(
    /origin/,
  );
});

it('writes kind and origin only when they are given', () => {
  append({ log: 'history', kind: 'decision' });
  append({ log: 'notepad', origin: 'user' });
  append({ log: 'notepad' });
  expect(
    JSON.parse(readFileSync(join(directory, 'history.jsonl'), 'utf8')),
  ).toEqual({
    at: through,
    text: 'entry',
    kind: 'decision',
  });
  const notepad = readFileSync(join(directory, 'notepad.jsonl'), 'utf8')
    .trimEnd()
    .split('\n')
    .map((line): unknown => JSON.parse(line));
  expect(notepad).toEqual([
    { at: through, text: 'entry', origin: 'user' },
    { at: through, text: 'entry' },
  ]);
});

it('answers a close with the summary and the three counts', () => {
  append({ log: 'notepad' });
  append({ log: 'notepad' });
  const kept = JSON.stringify({
    at: '2026-05-07T00:00:00.000Z',
    text: 'later',
  });
  writeFileSync(
    join(directory, 'notepad.jsonl'),
    `${readFileSync(join(directory, 'notepad.jsonl'), 'utf8')}${kept}\n`,
  );
  expect(handleRuntime({ ...request, user_confirmed: true }, now)).toEqual({
    status: 'ok',
    op: 'close',
    set: 'flow',
    files: ['index.md', 'notepad.jsonl'],
    bytes:
      Buffer.byteLength('`notepad.jsonl` `history.jsonl`') + kept.length + 1,
    clearedNotepadLines: 2,
    notepadLines: 1,
    droppedHistoryLines: 0,
  });
});

it('answers a blocking violation with a rejection and changes nothing', () => {
  writeFileSync(join(directory, 'principles.md'), '- untagged\n');
  append({ log: 'notepad' });
  const result = handleRuntime(request, now);
  expect(result).toMatchObject({
    status: 'rejected',
    op: 'close',
    set: 'flow',
    displacedUserRules: [],
  });
  expect(result).toHaveProperty(
    'violations',
    expect.arrayContaining([
      expect.objectContaining({ file: 'principles.md', problem: 'untagged' }),
    ]),
  );
  expect(readFileSync(join(directory, 'notepad.jsonl'), 'utf8')).toContain(
    'entry',
  );
});

it('closes whatever the dial is', () => {
  writeConfig(root, 'project', { intervention: 'off' });
  expect(handleRuntime(request, now)).toMatchObject({
    status: 'ok',
    op: 'close',
  });
});

it('removes the snapshot together with the set', () => {
  expect(handleRuntime(request, now)).toMatchObject({ status: 'ok' });
  expect(existsSync(join(directory, '.snapshot', 'index.md'))).toBe(true);
  handleRuntime({ ...request, directives_op: 'remove' }, now);
  expect(existsSync(directory)).toBe(false);
});

it('passes user_confirmed to the core so that a displaced rule closes only with it', () => {
  writeFileSync(join(directory, 'principles.md'), '- [user] keep this\n');
  writeFileSync(
    join(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `principles.md`',
  );
  expect(handleRuntime(request, now)).toMatchObject({ status: 'ok' });
  writeFileSync(join(directory, 'principles.md'), '- [agent] other\n');
  expect(handleRuntime(request, now)).toMatchObject({
    status: 'rejected',
    displacedUserRules: ['[user] keep this'],
  });
  expect(
    handleRuntime({ ...request, user_confirmed: true }, now),
  ).toMatchObject({ status: 'ok' });
});
