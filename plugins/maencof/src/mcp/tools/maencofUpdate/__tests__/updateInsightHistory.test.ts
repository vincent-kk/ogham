/**
 * @file updateInsightHistory.test.ts
 * @description 레이어나 태그를 고쳐 수명 관리 대상이 된 문서의 기록.
 */
import { rmSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  appendInsightEvent,
  readInsightLifecycle,
  standingOf,
} from '../../../../core/insightLifecycle/index.js';
import type { MaencofUpdateInput } from '../../../../types/mcp.js';
import {
  createVault,
  writeDoc,
} from '../../__tests__/fixtures/insightVault.js';
import { handleMaencofUpdate } from '../index.js';

const PATH = '02_Derived/a.md';

let root: string;

/** 시계가 수명만큼 간 뒤에 고친다. 탄생으로 적지 않으면 바로 잠든 상태가 된다. */
async function update(frontmatter: MaencofUpdateInput['frontmatter']) {
  appendInsightEvent(root, {
    type: 'cite',
    path: '02_Derived/other.md',
    decision: 'd',
    discarded: ['x'],
  });
  const result = await handleMaencofUpdate(root, { path: PATH, frontmatter });
  expect(result.success).toBe(true);
  const { events, snapshot } = readInsightLifecycle(root);
  return { events: events.slice(1), standing: standingOf(snapshot, PATH) };
}

beforeEach(() => {
  root = createVault({ mode: 'shadow', ttl: 1 });
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('update 와 수명 기록', () => {
  it('레이어를 L2로 바로잡은 인사이트는 그때 태어난 것으로 센다', async () => {
    writeDoc(root, PATH, { layer: 4 });
    const { standing } = await update({ layer: 2 });
    expect(standing).toEqual({ status: 'active', remaining: 1 });
  });

  it('자동 캡처 태그가 새로 붙은 문서도 그때 태어난 것으로 센다', async () => {
    writeDoc(root, PATH, { tags: ['topic'] });
    const { standing } = await update({ tags: ['auto-insight', 'topic'] });
    expect(standing).toEqual({ status: 'active', remaining: 1 });
  });

  it.each([
    [
      '남은 sub_layer 를 지우며',
      { layer: 5, extra: 'sub_layer: topical\n' },
      { layer: 2, unset: ['sub_layer'] },
    ],
    ['잘못된 레이어 값을', { layer: 9 }, { layer: 2 }],
  ] as const)(
    '%s 바로잡은 인사이트도 그때 태어난 것으로 센다',
    async (_label, broken, patch) => {
      writeDoc(root, PATH, broken);
      const { standing } = await update({
        ...patch,
        unset: 'unset' in patch ? [...patch.unset] : undefined,
      });
      expect(standing).toEqual({ status: 'active', remaining: 1 });
    },
  );

  it('이미 대상인 문서를 고치면 수명도 기록도 바뀌지 않는다', async () => {
    writeDoc(root, PATH);
    const { events, standing } = await update({ title: 'renamed' });
    expect(events).toEqual([]);
    expect(standing.status).toBe('dormant');
  });
});
