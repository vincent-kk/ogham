/**
 * @file insightLifecycle.test.ts
 * @description insight_lifecycle — 현황의 집계와 사용자가 정한 사건의 기록.
 */
import { rmSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { KnowledgeGraph } from '../../../../types/graph.js';
import type { InsightLifecycleInput } from '../../../../types/mcp.js';
import { loadGraphIfNeeded } from '../../../server/graphCache/index.js';
import {
  createVault,
  setLifecycle,
  writeDoc,
} from '../../__tests__/fixtures/insightVault.js';
import { handleCiteInsight } from '../../citeInsight/index.js';
import { handleKgBuild } from '../../kgBuild/index.js';
import { handleInsightLifecycle } from '../index.js';

const A = '02_Derived/a.md';
const B = '02_Derived/b.md';
const C = '02_Derived/c.md';

let root: string;
let graph: KnowledgeGraph;

const run = (action: InsightLifecycleInput['action'], path?: string) =>
  handleInsightLifecycle(root, { action, path }, graph);
const cite = (path: string, discarded = ['x']) =>
  handleCiteInsight(root, { path, decision: `about ${path}`, discarded });

beforeEach(async () => {
  root = createVault({ mode: 'shadow', ttl: 2 });
  for (const path of [A, B, C]) writeDoc(root, path);
  writeDoc(root, '02_Derived/hand.md', { tags: ['topic'] });
  await handleKgBuild(root, {});
  graph = (await loadGraphIfNeeded(root))!;
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('status', () => {
  it('상태별 수, 잠든 목록, 최근 기여를 싣는다', async () => {
    await run('keep', B);
    await cite(A);
    await cite(A, []);
    await cite(A);
    expect(await run('status')).toMatchObject({
      success: true,
      mode: 'shadow',
      ttl: 2,
      clock: 2,
      citations: 3,
      counts: { active: 1, kept: 1, dormant: 1, rejected: 0 },
      reawakened: 0,
      reawakenedRatio: 0,
      asleep: [{ path: C, status: 'dormant', remaining: 0 }],
      kept: [B],
      recentContributions: [{ path: A }, { path: A, discarded: ['x'] }],
    });
  });

  it('깨어난 비율은 지금 잠든 것과 깨어난 것 가운데서 센다', async () => {
    await cite(A);
    await cite(A);
    await cite(B);
    expect(await run('status')).toMatchObject({
      counts: { dormant: 1 },
      reawakened: 1,
      reawakenedRatio: 0.5,
    });
  });

  it('잠든 적이 없으면 비율이 없고, 최근 기여는 새것부터 20건까지다', async () => {
    setLifecycle(root, { mode: 'shadow', ttl: 100 });
    for (let i = 0; i < 21; i++) await cite(i === 20 ? B : A);
    const report = await run('status');
    if (!('recentContributions' in report)) throw new Error(report.message);
    expect(report.reawakenedRatio).toBeNull();
    expect(report.recentContributions).toHaveLength(20);
    expect(report.recentContributions[0]!.path).toBe(B);
  });

  it('색인이 없으면 빌드를 안내한다', async () => {
    expect(
      await handleInsightLifecycle(root, { action: 'status' }, null),
    ).toMatchObject({
      success: false,
      message: expect.stringContaining('build'),
    });
  });
});

describe('사용자가 정하는 사건', () => {
  it('reject 는 바로 재우고 restore 는 수명을 처음부터 준다', async () => {
    expect(await run('reject', A)).toMatchObject({
      success: true,
      status: 'rejected',
    });
    await cite(B);
    expect(await run('restore', A)).toMatchObject({
      status: 'active',
      remaining: 2,
    });
  });

  it('지키는 인사이트의 reject 는 거절하고 restore 뒤에는 받는다', async () => {
    await run('keep', A);
    expect(await run('reject', A)).toMatchObject({ success: false });
    await run('restore', A);
    expect(await run('reject', A)).toMatchObject({ status: 'rejected' });
  });

  it.each(['keep', 'restore', 'reject'] as const)(
    '%s 는 경로가 없거나, 대상이 아니거나, 꺼져 있으면 거절한다',
    async (action) => {
      expect(await run(action)).toMatchObject({ success: false });
      expect(await run(action, '02_Derived/hand.md')).toMatchObject({
        success: false,
      });
      setLifecycle(root, { mode: 'off', ttl: 2 });
      expect(await run(action, A)).toMatchObject({ success: false });
    },
  );
});
