/**
 * @file dormancy.test.ts
 * @description 잠든 인사이트 제외 — 접기·절단 앞의 위치, 시드 예외, 캐시 키.
 */
import { beforeEach, describe, expect, it } from 'vitest';

import { buildAdjacencyList } from '../../../core/graphBuilder/index.js';
import { Layer, toNodeId } from '../../../types/common.js';
import type { NodeId } from '../../../types/common.js';
import type {
  KnowledgeEdge,
  KnowledgeGraph,
  KnowledgeNode,
} from '../../../types/graph.js';
import { invalidateQueryCache, query } from '../index.js';

function makeNode(
  id: string,
  overrides?: Partial<KnowledgeNode>,
): KnowledgeNode {
  return {
    id: toNodeId(id),
    path: id,
    title: id,
    layer: Layer.L2_DERIVED,
    tags: ['topic'],
    created: '2026-01-01',
    updated: '2026-01-01',
    mtime: 0,
    accessed_count: 0,
    ...overrides,
  };
}

function graphOf(
  nodes: KnowledgeNode[],
  links: Array<[string, string]> = [],
): KnowledgeGraph {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edges: KnowledgeEdge[] = links.map(([from, to]) => ({
    from: toNodeId(from),
    to: toNodeId(to),
    type: 'LINK',
    weight: 1,
  }));
  const edgeWeightMap = new Map<NodeId, Map<NodeId, number>>();
  for (const { from, to, weight } of edges)
    edgeWeightMap.set(
      from,
      new Map([...(edgeWeightMap.get(from) ?? []), [to, weight]]),
    );
  return {
    nodes: nodeMap,
    edges,
    adjacencyList: buildAdjacencyList(nodeMap, edges),
    edgeWeightMap,
    builtAt: '2026-12-28T00:00:00Z',
    nodeCount: nodeMap.size,
    edgeCount: edges.length,
  };
}

const ids = (...paths: string[]): ReadonlySet<NodeId> =>
  new Set(paths.map(toNodeId));
const pathsOf = (result: ReturnType<typeof query>): string[] =>
  result.results.map((r) => r.nodeId);

beforeEach(invalidateQueryCache);

describe('잠든 인사이트 제외', () => {
  const flat = graphOf(['a.md', 'b.md', 'c.md'].map((id) => makeNode(id)));

  it('절단 전에 빼서 다음 문서가 자리를 채우고 뺀 건수를 알린다', () => {
    const before = query(flat, ['topic'], { maxResults: 2 });
    const after = query(flat, ['topic'], {
      maxResults: 2,
      dormantIds: ids('a.md'),
    });
    expect(pathsOf(before)).toEqual(['a.md', 'b.md']);
    expect(before).not.toHaveProperty('dormantMatches');
    expect(pathsOf(after)).toEqual(['b.md', 'c.md']);
    expect(after.dormantMatches).toBe(1);
    expect(after.exploredNodes).toBe(before.exploredNodes);
  });

  it('다른 필터가 거른 문서는 뺀 건수에 넣지 않는다', () => {
    const result = query(flat, ['topic'], {
      layerFilter: [3],
      dormantIds: ids('a.md'),
    });
    expect(result).not.toHaveProperty('dormantMatches');
  });

  it('잠든 집합이 바뀌면 캐시가 옛 결과를 돌려주지 않는다', () => {
    const search = (...asleep: string[]) =>
      pathsOf(query(flat, ['topic'], { dormantIds: ids(...asleep) }));
    expect(search('a.md')).toEqual(['b.md', 'c.md']);
    expect(search('b.md')).toEqual(['a.md', 'c.md']);
    expect(search()).toEqual(['a.md', 'b.md', 'c.md']);
    expect(search('a.md')).toEqual(['b.md', 'c.md']);
  });

  it('경로로 지정한 잠든 문서는 시드로 쓰고 뺀 건수에 넣지 않는다', () => {
    const graph = graphOf(
      [makeNode('seed.md'), makeNode('near.md')],
      [['seed.md', 'near.md']],
    );
    const plain = query(graph, ['seed.md']);
    const result = query(graph, ['seed.md'], { dormantIds: ids('seed.md') });
    expect(pathsOf(result)).toEqual(['near.md']);
    expect(result.results).toEqual(plain.results);
    expect(result).not.toHaveProperty('dormantMatches');
  });

  it('잠든 문서도 이웃에게 활성을 전달한다', () => {
    const graph = graphOf(
      [
        makeNode('bridge.md', { tags: ['needle'] }),
        makeNode('far.md', { tags: ['other'] }),
      ],
      [['bridge.md', 'far.md']],
    );
    const result = query(graph, ['needle'], { dormantIds: ids('bridge.md') });
    expect(pathsOf(result)).toEqual(['far.md']);
  });
});

describe('클러스터와 잠든 인사이트', () => {
  const graph = graphOf([
    makeNode('old.md', { clusterKey: 'th', updated: '2026-01-01' }),
    makeNode('new.md', { clusterKey: 'th', updated: '2026-02-01' }),
    makeNode('silent.md', {
      clusterKey: 'th',
      updated: '2026-03-01',
      tags: ['quiet'],
    }),
  ]);

  it('잠든 멤버는 접힌 수에도, 전역 대표 승계에도 들지 않는다', () => {
    const [item, ...rest] = query(graph, ['topic'], {
      dormantIds: ids('new.md', 'silent.md'),
    }).results;
    expect(rest).toEqual([]);
    expect(item!.nodeId).toBe('old.md');
    expect(item).not.toHaveProperty('collapsedCount');
  });

  it('잠든 멤버의 매칭은 시드 접촉으로 보고하지 않는다', () => {
    const matches = (dormantIds?: ReadonlySet<NodeId>) =>
      query(graph, ['topic'], { dormantIds }).clusterMatches;
    expect(matches()).toEqual({ th: ['new.md', 'old.md'] });
    expect(matches(ids('new.md'))).toEqual({ th: ['old.md'] });
  });
});
