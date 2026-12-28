// filid:contract AC-insight-event-log
/**
 * @file insightEventLog.spec.ts
 * @description 사건 기록 파일 — 형식, 깨진 줄, 동시 추가.
 */
import { execFile } from 'node:child_process';
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { appendInsightEvent } from '../operations/appendInsightEvent.js';
import { insightEventsPath } from '../operations/insightEventsPath.js';
import { readInsightEvents } from '../operations/readInsightEvents.js';

const WRITERS = 4;
const EVENTS_PER_WRITER = 150;

/** 별도 프로세스가 실제 추가 함수를 반복 호출한다. argv: 모듈 URL, vault, 작성자 번호, 횟수 */
const WRITER_SCRIPT = `
const [url, vault, writer, count] = process.argv.slice(1);
const { appendInsightEvent } = await import(url);
for (let i = 0; i < Number(count); i++)
  appendInsightEvent(vault, {
    type: 'cite', path: \`02_Derived/\${writer}-\${i}.md\`, decision: 'd', discarded: ['x'],
  });
`;

let vault: string;

beforeEach(() => {
  vault = mkdtempSync(join(tmpdir(), 'insight-events-'));
});

afterEach(() => {
  rmSync(vault, { recursive: true, force: true });
});

describe('사건 기록 파일', () => {
  it('한 줄에 시각과 사건을 적고 경로를 같은 키로 통일한다', () => {
    appendInsightEvent(
      vault,
      {
        type: 'cite',
        path: `./02_Derived/${'가'.normalize('NFD')}.md`,
        decision: '수명을 기여 횟수로 잰다',
        discarded: ['날짜로 잰다'],
      },
      new Date('2026-12-28T06:00:00Z'),
    );
    expect(readFileSync(insightEventsPath(vault), 'utf-8')).toBe(
      '\n{"at":"2026-12-28T06:00:00.000Z","type":"cite","path":"02_Derived/가.md","decision":"수명을 기여 횟수로 잰다","discarded":["날짜로 잰다"]}\n',
    );
  });

  it('파일이 없으면 빈 목록이다', () => {
    expect(readInsightEvents(vault)).toEqual([]);
  });

  it('깨진 줄과 모르는 사건만 건너뛴다', () => {
    const file = insightEventsPath(vault);
    mkdirSync(dirname(file), { recursive: true });
    appendInsightEvent(vault, { type: 'keep', path: 'a.md' });
    appendFileSync(
      file,
      '{"at":"x","type":"ci\n\n{"at":"x","type":"later","path":"a.md"}\nnull\n',
    );
    appendInsightEvent(vault, { type: 'restore', path: 'a.md' });
    expect(readInsightEvents(vault).map(({ type }) => type)).toEqual([
      'keep',
      'restore',
    ]);
  });

  it('마지막 줄이 끊겨 있어도 뒤에 추가한 사건을 잃지 않는다', () => {
    appendInsightEvent(vault, { type: 'keep', path: 'a.md' });
    appendFileSync(insightEventsPath(vault), '{"at":"x","type":"ci');
    appendInsightEvent(vault, { type: 'restore', path: 'a.md' });
    expect(readInsightEvents(vault).map(({ type }) => type)).toEqual([
      'keep',
      'restore',
    ]);
  });

  it('여러 프로세스가 동시에 추가해도 모든 사건이 남는다', async () => {
    const moduleUrl = new URL(
      '../operations/appendInsightEvent.ts',
      import.meta.url,
    ).href;
    await Promise.all(
      Array.from({ length: WRITERS }, (_, writer) =>
        promisify(execFile)(process.execPath, [
          '--import',
          'tsx',
          '--input-type=module',
          '-e',
          WRITER_SCRIPT,
          moduleUrl,
          vault,
          String(writer),
          String(EVENTS_PER_WRITER),
        ]),
      ),
    );
    const paths = readInsightEvents(vault).map(({ path }) => path);
    expect(paths).toHaveLength(WRITERS * EVENTS_PER_WRITER);
    expect(new Set(paths).size).toBe(paths.length);
  }, 30_000);
});
