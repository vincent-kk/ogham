/**
 * @file insightDormancy.test.ts
 * @description 디스크 vault 에서 모드별 검색 결과와 잠든 문서에 닿는 다른 길을 확인한다.
 */
import { appendFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { invalidateQueryCache } from '../../../search/queryEngine/index.js';
import type { KnowledgeGraph } from '../../../types/graph.js';
import type { InsightLifecycleConfig } from '../../../types/insight.js';
import type { KgContextInput, KgSearchInput } from '../../../types/mcp.js';
import { loadGraphIfNeeded } from '../../server/graphCache/index.js';
import {
  handleCiteInsight,
  handleInsightLifecycle,
  handleKgBuild,
  handleKgContext,
  handleKgInventory,
  handleKgSearch,
  handleMaencofRead,
} from '../index.js';

import {
  createVault,
  setLifecycle,
  writeDoc,
} from './fixtures/insightVault.js';

const ASLEEP = '02_Derived/asleep.md';
const CITED = '02_Derived/cited.md';
const HANDMADE = '02_Derived/handmade.md';

let root: string;
let graph: KnowledgeGraph;

const cite = (path: string) =>
  handleCiteInsight(root, { path, decision: 'd', discarded: ['x'] });

async function search(input: KgSearchInput = { seed: ['topic'] }) {
  const result = await handleKgSearch(graph, input, root);
  if ('error' in result) throw new Error(result.error);
  const { durationMs: _ignored, ...rest } = result;
  return { ...rest, paths: result.results.map(({ path }) => path).sort() };
}

async function context(input: Partial<KgContextInput> = {}) {
  const result = await handleKgContext(
    graph,
    { query: 'topic', ...input },
    root,
  );
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** 시계가 1 간 뒤 ttl 1 인 vault — 인용한 문서만 깨어 있다. */
const activate = (mode: InsightLifecycleConfig['mode']): void =>
  setLifecycle(root, { mode, ttl: 1 });

beforeEach(async () => {
  invalidateQueryCache();
  root = createVault({ mode: 'shadow', ttl: 1 });
  writeDoc(root, ASLEEP, { extra: 'cluster_key: th\n' });
  writeDoc(root, CITED, { extra: 'cluster_key: th\n' });
  writeDoc(root, HANDMADE, { tags: ['topic'] });
  await handleKgBuild(root, {});
  graph = (await loadGraphIfNeeded(root))!;
  await cite(CITED);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('off 와 shadow', () => {
  it.each(['off', 'shadow'] as const)(
    '%s 의 검색 결과는 수명 기능이 없는 검색과 같다',
    async (mode) => {
      activate(mode);
      const plain = await handleKgSearch(graph, { seed: ['topic'] });
      const { paths: _paths, ...current } = await search();
      expect(plain).toMatchObject(current);
      expect(current).not.toHaveProperty('dormantMatches');
      expect(await context()).toEqual(
        await handleKgContext(graph, { query: 'topic' }),
      );
    },
  );
});

describe('active', () => {
  beforeEach(() => activate('active'));

  it('kg_search 는 잠든 인사이트를 확장에서도 빼고 건수를 알린다', async () => {
    const result = await search();
    expect(result.paths).toEqual([CITED, HANDMADE]);
    expect(result.dormantMatches).toBe(1);
    expect(JSON.stringify(result)).not.toContain(ASLEEP);
  });

  it('include_dormant 는 잠든 인사이트를 되찾는다', async () => {
    const result = await search({ seed: ['topic'], include_dormant: true });
    expect(JSON.stringify(result)).toContain(ASLEEP);
    expect(result).not.toHaveProperty('dormantMatches');
    const opened = await context({ include_dormant: true });
    expect(opened).not.toHaveProperty('dormantMatches');
  });

  it('클러스터 열거에서도 빼고 총원과 뺀 건수를 나눠 알린다', async () => {
    const result = await search({ cluster: 'th' });
    expect(result.paths).toEqual([CITED]);
    expect(result.clusterSize).toBe(1);
    expect(result.dormantMatches).toBe(1);
    const all = await search({ cluster: 'th', include_dormant: true });
    expect(all.paths).toEqual([ASLEEP, CITED]);
  });

  it('kg_context 는 두 응답 모드 모두에서 뺀다', async () => {
    const block = await context();
    expect(block.context).not.toContain(ASLEEP);
    expect(block.dormantMatches).toBe(1);
    const list = await context({ include_content: false });
    expect(list.documents!.map(({ path }) => path).sort()).toEqual([
      CITED,
      HANDMADE,
    ]);
    expect(list.dormantMatches).toBe(1);
  });

  it('잠든 인사이트를 인용하면 다음 검색부터 돌아온다', async () => {
    expect((await search()).paths).not.toContain(ASLEEP);
    expect(await cite(ASLEEP)).toMatchObject({ status: 'active' });
    const result = await search({ seed: ['topic'], max_results: 10 });
    expect(result.paths).toContain(ASLEEP);
    expect(JSON.stringify(result)).not.toContain(CITED);
  });

  it('경로로 읽기와 kg_inventory 는 잠든 문서를 보여 준다', async () => {
    expect(await handleMaencofRead(root, { path: ASLEEP })).toMatchObject({
      success: true,
    });
    expect(await handleKgInventory(root, {})).toMatchObject({
      items: expect.arrayContaining([
        expect.objectContaining({ path: ASLEEP }),
      ]),
    });
  });

  it('기록에 깨진 줄이 있어도 검색한다', async () => {
    appendFileSync(
      join(root, '.maencof-meta', 'insight-events.ndjson'),
      '{"type":"cite"\n',
    );
    expect((await search()).paths).toEqual([CITED, HANDMADE]);
  });

  it('기록 파일이 없으면 아무것도 잠들지 않는다', async () => {
    rmSync(join(root, '.maencof-meta', 'insight-events.ndjson'));
    expect(await search()).not.toHaveProperty('dormantMatches');
  });

  it('지킨 인사이트는 빼지 않는다', async () => {
    await handleInsightLifecycle(root, { action: 'keep', path: ASLEEP }, graph);
    expect(await search()).not.toHaveProperty('dormantMatches');
  });
});
