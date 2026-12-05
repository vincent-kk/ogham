import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

import {
  ensureDirectorySync,
  portableJoin,
  writeFileAtomicallySync,
} from '@ogham/cross-platform';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { renderDirectives } from '../../../core/directives/utils/renderDirectives.js';
import { summarizeDirectiveSet } from '../../../core/directives/utils/summarizeDirectiveSet.js';
import { updateDirectiveBinding } from '../../../core/directives/utils/updateDirectiveBinding.js';
import { writeConfig } from '../../../core/infra/configLoader/loaders/writeConfig.js';
import type { SessionStartInput } from '../../../types/hooks.js';
import { WORKFLOW_ADAPTER } from '../../shared/workflowAdapter.js';
import { workflowIdentity } from '../../shared/workflowHost/workflowIdentity.js';
import { processSessionStart } from '../setup.js';

const OVER_LINE = (count: number) =>
  `Documents over their limits: ${count}; hold a retrospective first.`;
const FALLBACK =
  'Read index.md in each directory before continuing; where there is none, reread every file except binding.json.';

let root: string;
let directory: string;

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-budget-injection-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  ensureDirectorySync(directory);
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

/** Write set files. */
function seedSet(files: Record<string, string>): void {
  for (const [name, body] of Object.entries(files))
    writeFileAtomicallySync(portableJoin(directory, name), body);
}

/** Render the set with the given budget. */
function render(budget = 8192): string[] {
  const summary = summarizeDirectiveSet(root, 'flow');
  if (!summary) throw new Error('set missing');
  return renderDirectives(root, [summary], budget);
}

/** ASCII text of `bytes` bytes in lines of 100 characters. */
function wrapped(bytes: number): string {
  let text = '';
  while (text.length < bytes) text += text.length % 101 === 100 ? '\n' : 'x';
  return text;
}

it('asks for orchestration.md among the required reads, between the dashboard and the notepad', () => {
  seedSet({
    'index.md': 'entry',
    'principles.md': 'p',
    'dashboard.md': 'd',
    'orchestration.md': 'o',
    'notepad.jsonl': '{"at":"2026-01-01T00:00:00.000Z","text":"n"}\n',
  });
  expect(render()).toEqual([
    '[seiri] Directives flow',
    directory,
    '--- index.md ---',
    'entry',
    'Read principles.md, dashboard.md, orchestration.md, notepad.jsonl in that directory before continuing.',
  ]);
});

it('adds the over-limit line after the required reads when a document is over its limit', () => {
  seedSet({
    'index.md': 'entry',
    'orchestration.md': wrapped(8193),
  });
  expect(render()).toEqual([
    '[seiri] Directives flow',
    directory,
    '--- index.md ---',
    'entry',
    'Read orchestration.md in that directory before continuing.',
    OVER_LINE(1),
  ]);
});

it('counts the extension total as one document alongside one over-limit orchestration document', () => {
  seedSet({
    'index.md': 'entry',
    'orchestration.md': wrapped(8193),
    'a.md': wrapped(14000),
    'b.md': wrapped(14000),
    'c.md': wrapped(14000),
    'd.md': wrapped(14000),
    'e.md': wrapped(14000),
  });
  expect(render().at(-1)).toBe(OVER_LINE(2));
});

it('adds the over-limit line after the path line when the block is rendered as pointers', () => {
  seedSet({
    'index.md': 'entry',
    'orchestration.md': wrapped(8193),
  });
  expect(render(1)).toEqual([
    '[seiri] Directives flow',
    directory,
    OVER_LINE(1),
    FALLBACK,
  ]);
});

it('keeps the entry document line first and does not count the entry document in pointer mode', () => {
  seedSet({
    'index.md': wrapped(4097),
    'dashboard.md': wrapped(4097),
  });
  expect(render()).toEqual([
    '[seiri] Directives flow',
    directory,
    'index.md exceeds 4096 bytes; split it.',
    OVER_LINE(1),
    FALLBACK,
  ]);
});

it('adds no over-limit line when only the entry document is over its limit', () => {
  seedSet({ 'index.md': wrapped(4097) });
  expect(render()).toEqual([
    '[seiri] Directives flow',
    directory,
    'index.md exceeds 4096 bytes; split it.',
    FALLBACK,
  ]);
});

it('adds no over-limit line when nothing is over', () => {
  seedSet({ 'index.md': 'entry', 'orchestration.md': wrapped(8192) });
  expect(render()).toEqual([
    '[seiri] Directives flow',
    directory,
    '--- index.md ---',
    'entry',
    'Read orchestration.md in that directory before continuing.',
  ]);
});

it('adds no over-limit line to a set without an entry document', () => {
  seedSet({ 'focus.md': wrapped(30000) });
  expect(render(100000)).toEqual([
    '[seiri] Directives flow',
    '--- focus.md ---',
    wrapped(30000),
  ]);
});

it('names orchestration.md in the required reads and the over-limit line through the session start hook', () => {
  const now = 1_700_000_000_000;
  writeConfig(root, 'project', { intervention: 'strict' });
  const input: SessionStartInput = {
    cwd: root,
    session_id: 'session-a',
    hook_event_name: 'SessionStart',
    source: 'compact',
  };
  const identity = workflowIdentity(input, WORKFLOW_ADAPTER)!;
  directory = portableJoin(identity.root, '.seiri', 'directives', 'flow');
  ensureDirectorySync(directory);
  seedSet({
    'index.md': 'entry',
    'principles.md': wrapped(16385),
    'orchestration.md': 'o',
  });
  updateDirectiveBinding(identity.root, 'flow', () => ({
    enabled: true,
    root: identity.root,
    scope: 'session',
    actor: identity.actor,
    boundAt: now - 1,
  }));
  vi.stubEnv('CLAUDE_PLUGIN_ROOT', root);
  const context =
    processSessionStart(input, WORKFLOW_ADAPTER, now).hookSpecificOutput
      ?.additionalContext ?? '';
  expect(context).toContain(
    'Read principles.md, orchestration.md in that directory before continuing.',
  );
  expect(context).toContain(OVER_LINE(1));
});
