import { chmodSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

import {
  ensureDirectorySync,
  portableDirname,
  portableJoin,
  writeFileAtomicallySync,
} from '@ogham/cross-platform';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { inspectDirectiveSet } from '../utils/inspectDirectiveSet.js';
import { listDirectiveFiles } from '../utils/listDirectiveFiles.js';

let root: string;
let directory: string;

beforeEach(() => {
  root = mkdtempSync(portableJoin(tmpdir(), 'seiri-directive-budget-'));
  directory = portableJoin(root, '.seiri', 'directives', 'flow');
  ensureDirectorySync(directory);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Write set files; a name with a directory part creates the directory. */
function seedSet(files: Record<string, string>): void {
  for (const [name, body] of Object.entries(files)) {
    const path = portableJoin(directory, name);
    ensureDirectorySync(portableDirname(path));
    writeFileAtomicallySync(path, body);
  }
}

/** Text of exactly `bytes` ASCII bytes broken into lines of 100 characters, so no line nears the line limit. */
function wrapped(bytes: number): string {
  let text = '';
  while (text.length < bytes) text += text.length % 101 === 100 ? '\n' : 'x';
  return text;
}

/** A log record that is a valid JSON object of about the given byte size. */
function bigRecord(bytes: number): string {
  const filler = 'x'.repeat(bytes - '{"text":""}'.length);
  return `{"text":"${filler}"}`;
}

const violationsOf = () => inspectDirectiveSet(root, 'flow')?.violations;
const INDEX =
  '`principles.md` `dashboard.md` `orchestration.md` `notepad.jsonl` `history.jsonl`';

describe('limits of the standard documents', () => {
  it.each([
    ['orchestration.md', 8192, wrapped(8193)],
    ['notepad.jsonl', 8192, bigRecord(8193)],
    ['history.jsonl', 32768, bigRecord(32769)],
  ])('reports %s over its %i-byte limit', (file, limit, body) => {
    seedSet({ 'index.md': INDEX, [file]: body });
    expect(violationsOf()).toEqual([
      {
        file,
        problem: 'over_limit',
        detail: `${Buffer.byteLength(body)} bytes; limit ${limit}`,
      },
    ]);
  });

  it('accepts each of those documents at exactly its limit', () => {
    seedSet({
      'index.md': INDEX,
      'orchestration.md': wrapped(8192),
      'notepad.jsonl': bigRecord(8192),
      'history.jsonl': bigRecord(32768),
    });
    expect(violationsOf()).toEqual([]);
  });
});

describe('extension documents', () => {
  it('limits each extension document, including ones in a subdirectory', () => {
    seedSet({
      'index.md': '`stage.md` `notes/deep.md` `small.md`',
      'stage.md': wrapped(16385),
      'notes/deep.md': wrapped(16385),
      'small.md': wrapped(16384),
    });
    expect(violationsOf()).toEqual([
      {
        file: 'notes/deep.md',
        problem: 'over_limit',
        detail: '16385 bytes; limit 16384',
      },
      {
        file: 'stage.md',
        problem: 'over_limit',
        detail: '16385 bytes; limit 16384',
      },
    ]);
  });

  it('accepts extension documents that add up to exactly the total limit', () => {
    seedSet({
      'index.md': '`a.md` `b.md` `c.md` `d.md`',
      'a.md': wrapped(16384),
      'b.md': wrapped(16384),
      'c.md': wrapped(16384),
      'd.md': wrapped(16384),
    });
    expect(violationsOf()).toEqual([]);
  });

  it('reports the total under the file "*" after every per-file violation', () => {
    seedSet({
      'index.md': '`principles.md` `a.md` `b.md` `c.md` `d.md` `zz.md`',
      'a.md': wrapped(16384),
      'b.md': wrapped(16384),
      'c.md': wrapped(16384),
      'd.md': wrapped(16384),
      'zz.md': wrapped(16385),
      'principles.md': wrapped(16385),
    });
    expect(violationsOf()).toEqual([
      {
        file: 'principles.md',
        problem: 'over_limit',
        detail: '16385 bytes; limit 16384',
      },
      {
        file: 'zz.md',
        problem: 'over_limit',
        detail: '16385 bytes; limit 16384',
      },
      {
        file: '*',
        problem: 'over_limit',
        detail: '81921 bytes; limit 65536',
      },
    ]);
  });

  it('does not count standard documents toward the extension total', () => {
    seedSet({
      'index.md': `${INDEX} \`a.md\` \`b.md\` \`c.md\` \`d.md\``,
      'a.md': wrapped(16384),
      'b.md': wrapped(16384),
      'c.md': wrapped(16384),
      'd.md': wrapped(16384),
      'history.jsonl': bigRecord(32768),
      'principles.md': wrapped(16384),
    });
    expect(violationsOf()).toEqual([]);
  });
});

describe('long lines', () => {
  it('counts code points and accepts a line of exactly 400', () => {
    seedSet({ 'index.md': `\`stage.md\`\n`, 'stage.md': '😀'.repeat(400) });
    expect(violationsOf()).toEqual([]);
  });

  it('reports the longest line with its original line number, counting code points', () => {
    seedSet({
      'index.md': '`stage.md`',
      'stage.md': `short\n${'😀'.repeat(401)}\n${'a'.repeat(450)}\n`,
    });
    expect(violationsOf()).toEqual([
      {
        file: 'stage.md',
        problem: 'long_line',
        detail: 'line 3; 450 characters; limit 400',
      },
    ]);
  });

  it('numbers lines of the original file past a fenced block and ignores lines inside it', () => {
    seedSet({
      'index.md': '`stage.md`',
      'stage.md': `intro\n\`\`\`\n${'c'.repeat(900)}\n\`\`\`\n${'b'.repeat(401)}\n`,
    });
    expect(violationsOf()).toEqual([
      {
        file: 'stage.md',
        problem: 'long_line',
        detail: 'line 5; 401 characters; limit 400',
      },
    ]);
  });

  it('measures the entry document and skips files that are not markdown', () => {
    seedSet({
      'index.md': `\`data.jsonl\` ${'i'.repeat(401)}`,
      'data.jsonl': 'd'.repeat(500),
    });
    expect(violationsOf()).toEqual([
      {
        file: 'index.md',
        problem: 'long_line',
        detail: 'line 1; 414 characters; limit 400',
      },
    ]);
  });
});

describe('source marks in principles.md', () => {
  it('reports unmarked list items once, with the first line and the count', () => {
    seedSet({
      'index.md': '`principles.md`',
      'principles.md': [
        '# Principles',
        '- [user] kept',
        '- plain bullet',
        '1. [agent] numbered and marked',
        '2. numbered unmarked',
        '* star unmarked',
        '+ [user]no space after the mark',
        '```',
        '- inside a fence',
        '```',
        'not a list item',
      ].join('\n'),
    });
    expect(violationsOf()).toEqual([
      {
        file: 'principles.md',
        problem: 'untagged',
        detail: 'line 3; 4 items',
      },
    ]);
  });

  it('accepts a principles document whose items are all marked', () => {
    seedSet({
      'index.md': '`principles.md`',
      'principles.md': '- [user] one\n  - [agent] nested\n10. [agent] ten\n',
    });
    expect(violationsOf()).toEqual([]);
  });

  it('does not check list items of other documents', () => {
    seedSet({
      'index.md': '`stage.md`\n- an unmarked item of the entry',
      'stage.md': '- unmarked\n',
    });
    expect(violationsOf()).toEqual([]);
  });
});

describe.skipIf(process.platform === 'win32' || process.getuid?.() === 0)(
  'a markdown document that cannot be read',
  () => {
    it('is reported as unreadable with the error code', () => {
      seedSet({ 'index.md': '`stage.md`', 'stage.md': 'text' });
      chmodSync(portableJoin(directory, 'stage.md'), 0o000);
      expect(violationsOf()).toEqual([
        { file: 'stage.md', problem: 'unreadable', detail: 'EACCES' },
      ]);
    });
  },
);

describe('snapshot directories', () => {
  it('are left out of the file list and so out of every limit', () => {
    seedSet({
      'index.md': '`principles.md`',
      'principles.md': '- [user] rule',
      '.snapshot/index.md': wrapped(20000),
      '.snapshot/notes/stage.md': wrapped(20000),
      '.snapshot.tmp/stage.md': wrapped(20000),
      '.snapshot.prev/stage.md': wrapped(20000),
    });
    expect(
      listDirectiveFiles(directory)
        .map(({ name }) => name)
        .sort(),
    ).toEqual(['index.md', 'principles.md']);
    expect(violationsOf()).toEqual([]);
  });
});

describe('a set without an entry document', () => {
  it('is exempt from every limit and check', () => {
    seedSet({
      'focus.md': wrapped(20000),
      'principles.md': `- unmarked\n${'y'.repeat(600)}`,
      'history.jsonl': bigRecord(40000),
    });
    expect(inspectDirectiveSet(root, 'flow')).toEqual({
      structured: false,
      violations: [],
      notepadLines: 0,
    });
  });
});
