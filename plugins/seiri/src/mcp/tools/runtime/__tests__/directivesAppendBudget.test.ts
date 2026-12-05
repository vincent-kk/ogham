import {
  mkdirSync,
  mkdtempSync,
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
const now = 0;

/** Size in bytes of the line that `append` writes for the text "x" at time zero. */
const APPENDED_BYTES = Buffer.byteLength(
  `${JSON.stringify({ at: new Date(now).toISOString(), text: 'x' })}\n`,
);

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'seiri-append-budget-')));
  mkdirSync(join(root, '.git'));
  writeConfig(root, 'project', { intervention: 'standard' });
  directory = join(root, '.seiri', 'directives', 'flow');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.md'), '`notepad.jsonl` `history.jsonl`');
  request = {
    action: 'directives',
    project_root: root,
    set: 'flow',
    directives_op: 'append',
    log: 'notepad',
    text: 'x',
  };
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Seed a notepad so that, after one append, it holds exactly `bytes` bytes. */
function seedNotepadToReach(bytes: number): void {
  const before = bytes - APPENDED_BYTES;
  const pad = 'p'.repeat(before - '{"text":""}\n'.length);
  writeFileSync(join(directory, 'notepad.jsonl'), `{"text":"${pad}"}\n`);
}

it('reports the notepad size, no retrospective, and no violations for a clean set', () => {
  expect(handleRuntime(request, now)).toMatchObject({
    status: 'ok',
    op: 'append',
    log: 'notepad',
    notepadLines: 1,
    notepadBytes: APPENDED_BYTES,
    retrospectiveDue: false,
    violations: [],
  });
});

it('is not yet due one byte below 6,144 notepad bytes', () => {
  seedNotepadToReach(6143);
  expect(handleRuntime(request, now)).toMatchObject({
    notepadBytes: 6143,
    retrospectiveDue: false,
    violations: [],
  });
});

it('is due at exactly 6,144 notepad bytes', () => {
  seedNotepadToReach(6144);
  expect(handleRuntime(request, now)).toMatchObject({
    notepadBytes: 6144,
    retrospectiveDue: true,
    violations: [],
  });
});

it('is due when a document is over its limit and lists that violation', () => {
  writeFileSync(
    join(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `orchestration.md`',
  );
  writeFileSync(
    join(directory, 'orchestration.md'),
    `${`${'o'.repeat(99)}\n`.repeat(82)}`,
  );
  expect(handleRuntime(request, now)).toMatchObject({
    notepadBytes: APPENDED_BYTES,
    retrospectiveDue: true,
    violations: [
      {
        file: 'orchestration.md',
        problem: 'over_limit',
        detail: '8200 bytes; limit 8192',
      },
    ],
  });
});

it('is due for a notepad that grows past its own limit', () => {
  seedNotepadToReach(8193);
  expect(handleRuntime(request, now)).toMatchObject({
    notepadBytes: 8193,
    retrospectiveDue: true,
    violations: [
      {
        file: 'notepad.jsonl',
        problem: 'over_limit',
        detail: '8193 bytes; limit 8192',
      },
    ],
  });
});

it('reports the notepad size, zero when there is none, for a history append', () => {
  expect(
    handleRuntime({ ...request, log: 'history', kind: 'event' }, now),
  ).toMatchObject({
    log: 'history',
    notepadLines: 0,
    notepadBytes: 0,
    retrospectiveDue: false,
    violations: [],
  });
});

it('reports no violations for an unstructured set but still signals a full notepad', () => {
  rmSync(join(directory, 'index.md'));
  writeFileSync(join(directory, 'focus.md'), 'f'.repeat(30000));
  seedNotepadToReach(6144);
  expect(handleRuntime(request, now)).toMatchObject({
    notepadBytes: 6144,
    retrospectiveDue: true,
    violations: [],
  });
});

it('still reports success with no violations when the inspection throws after the write', () => {
  writeFileSync(
    join(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `principles.md`',
  );
  mkdirSync(join(directory, 'principles.md'));
  expect(handleRuntime(request, now)).toMatchObject({
    status: 'ok',
    op: 'append',
    notepadBytes: APPENDED_BYTES,
    retrospectiveDue: false,
    violations: [],
  });
});
