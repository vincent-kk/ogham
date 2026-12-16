import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { portableDirname, portableJoin } from '@ogham/cross-platform';
import { describe, expect, it } from 'vitest';

import { PERSIST_DIRECTIVES_MAX_BYTES } from '../constants/budgets.js';
import {
  DIRECTIVE_DOCUMENT_LIMITS,
  DIRECTIVE_EXTENSION_LIMIT,
  DIRECTIVE_EXTENSION_TOTAL_LIMIT,
  DIRECTIVE_REQUIRED_READS,
} from '../constants/directives.js';

/** The published persist-directives instructions; these checks bind them to the runtime's constants, not to model adherence. */
const skill = portableJoin(
  portableDirname(fileURLToPath(import.meta.url)),
  '../../skills/persist-directives',
);

/** The maintenance rules every new `index.md` starts with, pinned verbatim so the template cannot drift from the contract. */
const MAINTENANCE_RULES = [
  'While working, append one line to `notepad.jsonl` for anything that must not be lost.',
  "When a unit of work ends (a full round from planning through rework), hold a retrospective: distill the notepad into the documents above, append what happened to `history.jsonl`, refresh `dashboard.md`, then close the retrospective with the runtime's close operation.",
  'A `rewrite` document is never appended to: read it whole, rewrite the sentence that already covers the matter, and delete a rule that a later one replaces.',
  'Keep this file within its size limit; what does not fit moves to `principles.md`.',
];

/** Paths, relative to the skill directory, of every Markdown file of the skill. */
function persistDirectivesFiles(): string[] {
  return readdirSync(skill, { recursive: true, encoding: 'utf8' }).filter(
    (name) => name.endsWith('.md'),
  );
}

/**
 * Read one instruction file of the skill.
 * @param name Path relative to the skill directory.
 * @returns The file's text.
 */
function read(name: string): string {
  return readFileSync(portableJoin(skill, name), 'utf8');
}

describe('persist-directives skill documents', () => {
  it('keeps the entry file and its references within one byte budget', () => {
    const bytes = persistDirectivesFiles()
      .map((name) => Buffer.byteLength(read(name), 'utf8'))
      .reduce((total, size) => total + size, 0);
    expect(bytes).toBeLessThanOrEqual(PERSIST_DIRECTIVES_MAX_BYTES);
  });

  it('routes the entry file to both references and to the append operation', () => {
    const entry = read('SKILL.md');
    expect(entry).toContain('](references/structure.md)');
    expect(entry).toContain('](references/maintenance.md)');
    expect(entry).toContain('directives_op: "append"');
  });

  it('states each document limit the runtime enforces', () => {
    const rows = read('references/structure.md').split('\n');
    for (const [file, limit] of Object.entries(DIRECTIVE_DOCUMENT_LIMITS)) {
      const row = rows.find((line) => line.startsWith(`| \`${file}\` `));
      expect(row, file).toContain(`${limit.toLocaleString('en-US')} bytes`);
    }
  });

  it('has the runtime read orchestration.md after every compaction and says so in both tables', () => {
    expect(DIRECTIVE_REQUIRED_READS).toContain('orchestration.md');
    const structure = read('references/structure.md');
    const rows = structure
      .split('\n')
      .filter((line) => line.startsWith('| `orchestration.md` '));
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row).toContain('after every compaction');
  });

  it('states the extension document limits and the total (16,384 and 65,536 bytes)', () => {
    const structure = read('references/structure.md');
    expect(structure).toContain(
      `at most ${DIRECTIVE_EXTENSION_LIMIT.toLocaleString('en-US')} bytes`,
    );
    expect(structure).toContain(
      `at most ${DIRECTIVE_EXTENSION_TOTAL_LIMIT.toLocaleString('en-US')} bytes`,
    );
  });

  it('frees space by merging, then generalizing, then removing the least valuable rule', () => {
    const maintenance = read('references/maintenance.md');
    expect(maintenance).toContain(
      'merge rules that overlap, generalize rules that differ only in an example, and only then remove the rule of least value',
    );
    expect(maintenance).not.toContain('promote knowledge that outlives');
  });

  it('starts every entry document with the four maintenance rules', () => {
    const structure = read('references/structure.md');
    for (const rule of MAINTENANCE_RULES)
      expect(structure).toContain(`- ${rule}`);
  });

  it('tells the maintainer to replace rules rather than accumulate them', () => {
    const maintenance = read('references/maintenance.md');
    expect(maintenance).toContain('A `rewrite` document is never appended to.');
    expect(maintenance).toContain('The later user instruction wins.');
    expect(maintenance).toContain('is deleted, not kept beside it');
  });

  it('documents the close operation, the user confirmation and the snapshot', () => {
    const files = persistDirectivesFiles();
    const text = files.map(read).join('\n');
    expect(read('SKILL.md')).toContain('directives_op: "close"');
    expect(read('references/maintenance.md')).toContain('user_confirmed');
    expect(read('references/maintenance.md')).toContain('.snapshot');
    expect(text).toContain('displacedUserRules');
  });

  it('never tells the agent to empty the notepad by hand', () => {
    const text = persistDirectivesFiles().map(read).join('\n');
    for (const phrase of [
      'writing it as an empty file',
      'empty the notepad',
      'clear the notepad',
    ])
      expect(text).not.toContain(phrase);
  });
});
