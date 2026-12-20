// filid:contract AC-composition
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

import { LEVELS } from '../../../constants/levels.js';
import { RULE_LINE_MAX_CHARS } from '../../../constants/policy.js';
import type { BlasConfig } from '../../../types/config.js';
import type { RuleLine } from '../../../types/manifest.js';
import { composePolicy } from '../compose/composePolicy.js';
import { requireSelection } from '../compose/requireSelection.js';
import { resolveSelection } from '../compose/resolveSelection.js';
import { loadManifest } from '../loaders/loadManifest.js';
import { loadPolicySource } from '../loaders/loadPolicySource.js';
import { loadRuleTexts } from '../loaders/loadRuleTexts.js';

const pluginRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const rulesDir = join(pluginRoot, 'templates', 'rules');
const source = loadPolicySource(pluginRoot);

const ALL_TASTES = [
  'full-terms',
  'positive-form',
  'concrete-language',
  'operation-contract',
  'stated-premises',
  'outside-reader',
];

const KEEP_LINES = [
  '- Keep every claim as strong as the source states it: the same certainty, scope and frequency.',
  '- Keep numbers, names, dates, quotations, code and identifiers exactly as written.',
];

const ALL_ON = [
  '# Writing Policy',
  '',
  '## When writing or revising a document:',
  '',
  "- Follow Grice's maxims.",
  '- Omit needless words.',
  '- Write terms in full.',
  '- Put statements in positive form.',
  '- Use definite, specific, concrete language.',
  '',
  '## When writing a document:',
  '',
  '- Explain an operation as precondition, action, result.',
  '- Argue from stated definitions and premises.',
  '- Write for a reader who lacks your context.',
  '',
  '## When revising a document:',
  '',
  '- Revise as a copyedit.',
  ...KEEP_LINES,
].join('\n');

const NONE = [
  '# Writing Policy',
  '',
  '## When writing or revising a document:',
  '',
  "- Follow Grice's maxims.",
  '- Omit needless words.',
  '',
  '## When revising a document:',
  '',
  '- Revise as a copyedit.',
  ...KEEP_LINES,
].join('\n');

const fixtures: string[] = [];

/** The shipped manifest as JSON text, with its lines changed. */
function manifestWith(change: (lines: RuleLine[]) => RuleLine[]): string {
  return JSON.stringify({
    ...source.manifest,
    lines: change([...source.manifest.lines]),
  });
}

function makeFixtureRules(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'blas-fixture-'));
  fixtures.push(root);
  mkdirSync(join(root, 'templates', 'rules'), { recursive: true });
  for (const [name, text] of Object.entries(files))
    writeFileSync(join(root, 'templates', 'rules', name), text);
  return root;
}

function choose(level: BlasConfig['level'], tastes: string[]): BlasConfig {
  return { level, tastes };
}

afterEach(() => {
  for (const root of fixtures.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe('policy composition', () => {
  it('composes all six tastes at copyedit into the 21-line block', () => {
    const text = composePolicy(source, choose('copyedit', ALL_TASTES));
    expect(text).toBe(ALL_ON + '\n');
    expect(text.trimEnd().length).toBe(619);
  });

  it('composes no tastes into the 12-line block', () => {
    const text = composePolicy(source, choose('copyedit', []));
    expect(text).toBe(NONE + '\n');
    expect(text.trimEnd().length).toBe(339);
  });

  it('places the level line first in the revise group for every level', () => {
    const expected = ['proofread', 'copyedit', 'line edit', 'rewrite'];
    LEVELS.forEach((level, index) => {
      const lines = composePolicy(source, choose(level, [])).split('\n');
      const header = lines.indexOf('## When revising a document:');
      expect(lines[header + 2]).toBe(`- Revise as a ${expected[index]}.`);
    });
  });

  it('emits the title and three headers in order when only write-scope tastes are selected', () => {
    const lines = composePolicy(
      source,
      choose('proofread', ['operation-contract', 'outside-reader']),
    ).split('\n');
    const headers = lines.filter(
      (line) => !line.startsWith('- ') && line !== '',
    );
    expect(headers).toEqual([
      '# Writing Policy',
      '## When writing or revising a document:',
      '## When writing a document:',
      '## When revising a document:',
    ]);
  });
});

describe('selection', () => {
  it('drops an unknown taste with a warning', () => {
    const { config, warnings } = resolveSelection(source.manifest, {
      level: 'copyedit',
      tastes: ['full-terms', 'no-such-taste'],
    });
    expect(config.tastes).toEqual(['full-terms']);
    expect(warnings).toEqual(['unknown taste "no-such-taste" ignored']);
  });

  it('drops the wording tastes at proofread and keeps the write-only ones', () => {
    const { config, warnings } = resolveSelection(source.manifest, {
      level: 'proofread',
      tastes: ALL_TASTES,
    });
    expect(config.tastes).toEqual([
      'operation-contract',
      'stated-premises',
      'outside-reader',
    ]);
    expect(warnings).toHaveLength(3);
  });

  it('falls back to copyedit for an unknown level and stays silent when absent', () => {
    const unknown = resolveSelection(source.manifest, { level: 'bogus' });
    expect(unknown.config.level).toBe('copyedit');
    expect(unknown.warnings).toEqual(['unknown level "bogus"; using copyedit']);
    expect(resolveSelection(source.manifest, {})).toEqual({
      config: { level: 'copyedit', tastes: [] },
      warnings: [],
    });
  });

  it('selects no taste and warns once when tastes is not an array', () => {
    expect(resolveSelection(source.manifest, { tastes: 'full-terms' })).toEqual(
      {
        config: { level: 'copyedit', tastes: [] },
        warnings: ['tastes must be an array; none selected'],
      },
    );
  });

  it('returns manifest order for shuffled and duplicated input', () => {
    const { config } = resolveSelection(source.manifest, {
      level: 'rewrite',
      tastes: [
        'outside-reader',
        'full-terms',
        'outside-reader',
        'positive-form',
      ],
    });
    expect(config.tastes).toEqual([
      'full-terms',
      'positive-form',
      'outside-reader',
    ]);
  });

  it('requireSelection rejects a taste the level cannot hold', () => {
    expect(() =>
      requireSelection(source.manifest, choose('proofread', ['full-terms'])),
    ).toThrow('not available at level "proofread"');
  });
});

describe('template loading', () => {
  it('loadManifest throws on a manifest missing level-rewrite', () => {
    const manifest = JSON.parse(
      readFileSync(join(rulesDir, 'manifest.json'), 'utf8'),
    );
    manifest.lines = manifest.lines.filter(
      (line: { key: string }) => line.key !== 'level-rewrite',
    );
    const root = makeFixtureRules({
      'manifest.json': JSON.stringify(manifest),
    });
    expect(() => loadManifest(root)).toThrow('level-rewrite');
  });

  it('loadManifest throws on a level line for an undeclared level', () => {
    const root = makeFixtureRules({
      'manifest.json': manifestWith((lines) => [
        ...lines,
        { ...lines[lines.length - 1], key: 'level-shout', kind: 'level' },
      ]),
    });
    expect(() => loadManifest(root)).toThrow(
      '"level-shout" outside the declared revise levels',
    );
  });

  it('loadManifest throws on a level line outside the revise scope', () => {
    const root = makeFixtureRules({
      'manifest.json': manifestWith((lines) =>
        lines.map((line) =>
          line.key === 'level-rewrite' ? { ...line, scope: 'both' } : line,
        ),
      ),
    });
    expect(() => loadManifest(root)).toThrow(
      '"level-rewrite" outside the declared revise levels',
    );
  });

  it('loadRuleTexts throws on a two-line template', () => {
    const [first] = source.manifest.lines;
    const root = makeFixtureRules({ [`${first.key}.md`]: 'One.\nTwo.\n' });
    expect(() =>
      loadRuleTexts(root, { version: '1.0', lines: [first] }),
    ).toThrow('one line');
  });

  it('ships one short text file per manifest key', () => {
    const files = readdirSync(rulesDir)
      .filter((name) => name.endsWith('.md'))
      .map((name) => name.slice(0, -3))
      .sort();
    expect(files).toEqual(source.manifest.lines.map((line) => line.key).sort());
    for (const text of source.texts.values())
      expect(text.length).toBeLessThan(RULE_LINE_MAX_CHARS);
  });
});
