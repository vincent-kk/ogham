/**
 * @file moveInsightHistory.test.ts
 * @description 문서 이동이 인사이트 수명 기록을 잇는다.
 */
import { rmSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  readInsightLifecycle,
  standingOf,
} from '../../../../core/insightLifecycle/index.js';
import {
  createVault,
  writeDoc,
} from '../../__tests__/fixtures/insightVault.js';
import { handleCiteInsight } from '../../citeInsight/index.js';
import { handleInsightLifecycle } from '../../insightLifecycle/index.js';
import { handleMaencofMove } from '../index.js';

const FROM = '02_Derived/a.md';
const TO = '02_Derived/topic/a.md';

let root: string;
const standing = (path: string) =>
  standingOf(readInsightLifecycle(root).snapshot, path);
const events = () =>
  readInsightLifecycle(root).events.map(({ type, path }) => ({ type, path }));

beforeEach(() => {
  root = createVault({ mode: 'shadow', ttl: 1 });
  writeDoc(root, '02_Derived/other.md');
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('이동과 수명 기록', () => {
  it.each([
    ['keep', 'kept'],
    ['reject', 'rejected'],
  ] as const)('L2 안에서 옮겨도 %s 가 이어진다', async (action, status) => {
    writeDoc(root, FROM);
    await handleInsightLifecycle(root, { action, path: FROM }, null);
    const moved = await handleMaencofMove(root, {
      path: `./${FROM}`,
      target_layer: 2,
      target_subdirectory: 'topic',
    });
    expect(moved).toMatchObject({ success: true, path: TO });
    expect(standing(TO).status).toBe(status);
  });

  it.each([
    ['keep', 'kept'],
    ['reject', 'rejected'],
  ] as const)('L2를 나갔다가 돌아와도 %s 가 남는다', async (action, status) => {
    writeDoc(root, FROM);
    await handleInsightLifecycle(root, { action, path: FROM }, null);
    await handleMaencofMove(root, { path: FROM, target_layer: 4 });
    await handleMaencofMove(root, { path: '04_Action/a.md', target_layer: 2 });
    expect(standing(FROM).status).toBe(status);
  });

  it('L5에서 승격한 인사이트는 그때 태어난 것으로 센다', async () => {
    writeDoc(root, '05_Context/a.md', { layer: 5 });
    await handleCiteInsight(root, {
      path: '02_Derived/other.md',
      decision: 'd',
      discarded: ['x'],
    });
    await handleMaencofMove(root, {
      path: '05_Context/a.md',
      target_layer: 2,
    });
    expect(standing(FROM)).toEqual({ status: 'active', remaining: 1 });
  });

  it.each([
    ['keep', 'kept'],
    ['reject', 'rejected'],
  ] as const)(
    '%s 한 문서의 형식이 깨져 있어도 이동하면 상태가 이어진다',
    async (action, status) => {
      writeDoc(root, FROM);
      await handleInsightLifecycle(root, { action, path: FROM }, null);
      writeDoc(root, FROM, { extra: 'sub_layer: topical\n' });
      const moved = await handleMaencofMove(root, {
        path: FROM,
        target_layer: 2,
        target_subdirectory: 'topic',
      });
      expect(moved.success).toBe(true);
      expect(standing(TO).status).toBe(status);
    },
  );

  it('자동 캡처 문서가 아니면 적지 않는다', async () => {
    writeDoc(root, FROM, { tags: ['topic'] });
    await handleMaencofMove(root, {
      path: FROM,
      target_layer: 2,
      target_subdirectory: 'topic',
    });
    expect(events()).toEqual([]);
  });
});
