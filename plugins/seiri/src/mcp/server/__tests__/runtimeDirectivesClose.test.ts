import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { writeConfig } from '../../../core/infra/configLoader/loaders/writeConfig.js';
import { createServer } from '../lifecycle/createServer.js';

let root: string;
let directory: string;
let client: Client;

beforeEach(async () => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'seiri-server-close-')));
  mkdirSync(join(root, '.git'));
  writeConfig(root, 'project', { intervention: 'standard' });
  directory = join(root, '.seiri', 'directives', 'flow');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.md'), '`notepad.jsonl` `history.jsonl`');
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  client = new Client({ name: 'close-test', version: '0.0.0' });
  await client.connect(clientSide);
});
afterEach(async () => {
  await client.close();
  rmSync(root, { recursive: true, force: true });
});

/** Call the runtime tool with directive arguments. */
function callDirectives(args: Record<string, unknown>) {
  return client.callTool({
    name: 'runtime',
    arguments: {
      action: 'directives',
      project_root: root,
      set: 'flow',
      ...args,
    },
  });
}

it('passes kind, origin, through and user_confirmed through the schema to the handlers', async () => {
  const history = await callDirectives({
    directives_op: 'append',
    log: 'history',
    kind: 'decision',
    text: 'chose',
  });
  const notepad = await callDirectives({
    directives_op: 'append',
    log: 'notepad',
    origin: 'user',
    text: 'said',
  });
  const closed = await callDirectives({
    directives_op: 'close',
    through: '2999-01-01T00:00:00.000Z',
    user_confirmed: true,
  });

  expect(history.isError).not.toBe(true);
  expect(notepad.isError).not.toBe(true);
  expect(closed.isError).not.toBe(true);
  expect(JSON.stringify(closed.content)).toContain('clearedNotepadLines');
  expect(readFileSync(join(directory, 'notepad.jsonl'), 'utf8')).toBe('');
  expect(readFileSync(join(directory, 'history.jsonl'), 'utf8')).toContain(
    '"kind":"decision"',
  );
});

it('returns a tool error for a kind or origin outside the enumerations', async () => {
  const kind = await callDirectives({
    directives_op: 'append',
    log: 'history',
    kind: 'note',
    text: 'x',
  });
  const origin = await callDirectives({
    directives_op: 'append',
    log: 'notepad',
    origin: 'bot',
    text: 'x',
  });
  expect(kind.isError).toBe(true);
  expect(origin.isError).toBe(true);
});

it('returns a tool error for a close whose through is malformed', async () => {
  const result = await callDirectives({
    directives_op: 'close',
    through: '2026-02-30T00:00:00.000Z',
  });
  expect(result.isError).toBe(true);
});

it('accepts user_confirmed in the schema so that it lets a displaced user rule close', async () => {
  writeFileSync(join(directory, 'principles.md'), '- [user] keep\n');
  writeFileSync(
    join(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `principles.md`',
  );
  const through = '2999-01-01T00:00:00.000Z';
  const first = await callDirectives({ directives_op: 'close', through });
  expect(JSON.stringify(first.content)).toContain('status\\":\\"ok');
  writeFileSync(join(directory, 'principles.md'), '- [agent] other\n');
  const rejected = await callDirectives({ directives_op: 'close', through });
  expect(JSON.stringify(rejected.content)).toContain('status\\":\\"rejected');
  const confirmed = await callDirectives({
    directives_op: 'close',
    through,
    user_confirmed: true,
  });
  expect(JSON.stringify(confirmed.content)).toContain('status\\":\\"ok');
});
