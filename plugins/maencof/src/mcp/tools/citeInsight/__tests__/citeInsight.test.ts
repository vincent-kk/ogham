/**
 * @file citeInsight.test.ts
 * @description cite_insight — 기여 판정, 거절 조건, 기록 내용.
 */
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  createVault,
  setLifecycle,
  writeDoc,
} from '../../__tests__/fixtures/insightVault.js';
import { handleInsightLifecycle } from '../../insightLifecycle/index.js';
import { citeInsightInputSchema, handleCiteInsight } from '../index.js';

const PATH = '02_Derived/a.md';

let root: string;
const logFile = (): string =>
  join(root, '.maencof-meta', 'insight-events.ndjson');
const lines = (): unknown[] =>
  readFileSync(logFile(), 'utf-8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
const cite = (path = PATH, discarded = ['날짜로 잰다']) =>
  handleCiteInsight(root, { path, decision: '기여로 잰다', discarded });

beforeEach(() => {
  root = createVault({ mode: 'shadow', ttl: 5 });
  writeDoc(root, PATH);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('handleCiteInsight', () => {
  it('버린 선택지가 있는 인용은 기여로 적는다', async () => {
    expect(await cite(`./${PATH}`, ['  날짜로 잰다 ', ' '])).toMatchObject({
      success: true,
      path: PATH,
      contributed: true,
      status: 'active',
      remaining: 5,
      clock: 1,
    });
    expect(lines()).toEqual([
      {
        at: expect.any(String),
        type: 'cite',
        path: PATH,
        decision: '기여로 잰다',
        discarded: ['날짜로 잰다'],
      },
    ]);
  });

  it('버린 선택지가 비면 적기만 하고 시계는 그대로다', async () => {
    expect(await cite(PATH, [' '])).toMatchObject({
      success: true,
      contributed: false,
      clock: 0,
    });
    expect(lines()).toMatchObject([{ type: 'cite', discarded: [] }]);
  });

  it('물려진 인사이트를 인용하면 계속 잠들어 있다고 알린다', async () => {
    await handleInsightLifecycle(root, { action: 'reject', path: PATH }, null);
    const result = await cite();
    expect(result).toMatchObject({ contributed: true, status: 'rejected' });
    expect(result.message).toContain('until the user restores it');
  });

  it.each([
    ['사람이 만든 L2 문서', '02_Derived/hand.md'],
    ['L5 인사이트', '05_Context/b.md'],
    ['없는 문서', '02_Derived/none.md'],
    ['vault 밖 경로', '../outside.md'],
  ])('%s는 기록 없이 거절한다', async (_label, path) => {
    writeDoc(root, '02_Derived/hand.md', { tags: ['topic'] });
    writeDoc(root, '05_Context/b.md', { layer: 5 });
    expect(await cite(path)).toMatchObject({ success: false, path });
    expect(existsSync(logFile())).toBe(false);
  });

  it('꺼져 있으면 기록하지 않는다', async () => {
    setLifecycle(root, { mode: 'off', ttl: 5 });
    const result = await cite();
    expect(result.success).toBe(false);
    expect(result.message).toContain('lifecycle is off');
    expect(existsSync(logFile())).toBe(false);
  });

  it('입력 스키마는 빈 결정을 거부하고 빈 선택지 목록은 받는다', () => {
    const input = { path: PATH, decision: 'd', discarded: [] };
    expect(citeInsightInputSchema.safeParse(input).success).toBe(true);
    expect(
      citeInsightInputSchema.safeParse({ ...input, decision: ' ' }).success,
    ).toBe(false);
  });
});
