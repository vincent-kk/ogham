import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';

import { portableJoin, readUtf8FileIfExistsSync } from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { closeRetrospective } from '../utils/closeRetrospective.js';

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return { ...actual, renameSync: vi.fn(actual.renameSync) };
});

let root: string;
let directory: string;
const through = '2026-05-06T00:00:00.000Z';

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-rollback-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    portableJoin(directory, 'index.md'),
    '`notepad.jsonl` `history.jsonl` `principles.md`',
  );
  writeFileSync(portableJoin(directory, 'principles.md'), '- [agent] first\n');
});
afterEach(() => {
  vi.mocked(fs.renameSync).mockClear();
  rmSync(root, { recursive: true, force: true });
});

it('puts the previous snapshot back when the final rename fails', () => {
  expect(closeRetrospective(root, 'flow', through)).toMatchObject({
    closed: true,
  });
  writeFileSync(portableJoin(directory, 'principles.md'), '- [agent] second\n');
  const real = vi.mocked(fs.renameSync).getMockImplementation();
  vi.mocked(fs.renameSync).mockImplementation((from, to) => {
    if (String(from).endsWith('.snapshot.tmp')) throw new Error('rename failed');
    return real?.(from, to);
  });
  expect(() => closeRetrospective(root, 'flow', through)).toThrow(
    'rename failed',
  );
  vi.mocked(fs.renameSync).mockImplementation(real ?? (() => undefined));
  expect(
    readUtf8FileIfExistsSync(
      portableJoin(directory, '.snapshot', 'principles.md'),
    ),
  ).toBe('- [agent] first\n');
});
