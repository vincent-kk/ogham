/**
 * @file query.ts
 * @description 쿼리를 실행하여 관련 노드를 반환한다 — 시드 해석 → QGA-SA → 필터/캐싱.
 *
 * 온라인 검색 계층: 사전 계산된 가중치 + SA로 실시간 검색 수행.
 * 시간 제약: MCP 도구 호출 컨텍스트에서 100ms 이하 목표.
 */
import { isDateInWindow } from '../../../core/dateFormat/index.js';
import { runAccumulativeActivation } from '../../../core/spreadingActivation/index.js';
import type { NodeId } from '../../../types/common.js';
import type {
  ActivationResult,
  KnowledgeGraph,
  KnowledgeNode,
} from '../../../types/graph.js';
import { resolveSeedNodes } from '../seeds/resolveSeedNodes.js';
import type { QueryOptions, QueryResult } from '../types/types.js';

import { applyClusterSeedGate } from './applyClusterSeedGate.js';
import { applyLayerFilter } from './applyLayerFilter.js';
import { applySubLayerFilter } from './applySubLayerFilter.js';
import { applyTimeWindow } from './applyTimeWindow.js';
import { collapseClusters } from './collapseClusters.js';
import { collectClusterMatches } from './collectClusterMatches.js';
import { collectDesignatedIds } from './collectDesignatedIds.js';
import { collectQueryTokens } from './collectQueryTokens.js';
import { iterationsFromMaxHops } from './iterationsFromMaxHops.js';
import { sharedQueryCache } from './sharedQueryCache.js';
import { withholdDormant } from './withholdDormant.js';

/**
 * @param graph - 지식 그래프 (사전 계산된 가중치 포함)
 * @param seeds - 시드 후보 목록 (경로 또는 키워드)
 * @param options - 검색 옵션
 * @returns 검색 결과
 */
export function query(
  graph: KnowledgeGraph,
  seeds: string[],
  options: QueryOptions = {},
): QueryResult {
  const startTime = Date.now();
  const {
    maxResults = 10,
    maxHops = 5,
    layerFilter = [],
    dormantIds,
  } = options;

  // 캐시 조회
  const cached = sharedQueryCache.get(seeds, options, graph.builtAt);
  if (cached) return { ...cached, durationMs: Date.now() - startTime };

  // 시드 노드 결정 (매칭 품질 + 시드별 계수)
  const {
    scored: scoredSeeds,
    seedCounts,
    seedMatches,
  } = resolveSeedNodes(graph, seeds, {
    compoundOrScore: options.tuning?.compoundOrScore,
  });
  const seedIds = scoredSeeds.map((s) => s.nodeId);

  let results: ActivationResult[] = [];

  if (scoredSeeds.length > 0) {
    // QGA-SA: 합산-누적·차수 정규화·lexical 게이트 (반경은 T 반복으로 제어)
    const seedActivations = new Map<NodeId, number>();
    for (const s of scoredSeeds) seedActivations.set(s.nodeId, s.matchScore);

    const tuning = options.tuning;
    results = runAccumulativeActivation(graph, seedIds, {
      iterations: tuning?.iterations ?? iterationsFromMaxHops(maxHops),
      updateThreshold: tuning?.updateThreshold,
      gateFloor: tuning?.gateFloor,
      alphaBase: tuning?.alphaBase,
      queryTokens: collectQueryTokens(seeds),
      seedActivations,
      maxActiveNodes: 100,
    });
  }

  // Layer 필터 적용
  if (layerFilter.length > 0)
    results = applyLayerFilter(results, graph, layerFilter);

  // 서브레이어 pre-filter (layerFilter 와 같은 위치 — collapse·절단 전)
  if (options.subLayerFilter)
    results = applySubLayerFilter(results, graph, options.subLayerFilter);

  // updated 시간창 필터 (slice 이전 — truncation 전에 적용)
  results = applyTimeWindow(results, graph, options.since, options.until);

  // R11 — 클러스터 앵커 격리: 시드로 특정된 앵커만 결과에 남는다
  const seedTouchedIds = new Set<NodeId>(scoredSeeds.map((s) => s.nodeId));
  for (const matched of seedMatches)
    for (const id of matched) seedTouchedIds.add(id);
  results = applyClusterSeedGate(results, graph, seedTouchedIds);

  // path-exact 시드만 결과에서 제외 (키워드/태그 매칭 시드는 포함)
  const pathExactSeedSet = new Set(
    scoredSeeds
      .filter((s) => s.matchType === 'path-exact')
      .map((s) => s.nodeId),
  );

  const { awake, dormantMatches } = withholdDormant(
    results.filter((r) => !pathExactSeedSet.has(r.nodeId)),
    dormantIds,
  );

  // 클러스터 collapse (절단 전) — 전역 대표 후보도 활성 필터를 만족해야 한다.
  // path-exact 제외 노드는 대표 승계로도 부활하지 않는다 (결과 제외 계약의 연장).
  const isEligible = (node: KnowledgeNode): boolean =>
    !pathExactSeedSet.has(node.id) &&
    !dormantIds?.has(node.id) &&
    (layerFilter.length === 0 ||
      (layerFilter as number[]).includes(node.layer as number)) &&
    (!options.subLayerFilter || node.subLayer === options.subLayerFilter) &&
    isDateInWindow(node.updated, options.since, options.until);
  // 시드 지목 (R8) — 유일 매칭 멤버를 collapse 대표 최우선으로. path-exact 는
  // 결과 제외 계약이 우선이라 지목에서 차감한다.
  const designatedIds = collectDesignatedIds(graph, seedMatches);
  for (const id of pathExactSeedSet) designatedIds.delete(id);
  const filtered = collapseClusters(
    awake,
    graph,
    isEligible,
    designatedIds,
  ).slice(0, maxResults);

  // 시드 접촉 클러스터 보고 (R10) — 확산 전용 클러스터는 담기지 않는다
  const finalKeys = new Set(
    filtered.flatMap((r) => (r.clusterKey !== undefined ? [r.clusterKey] : [])),
  );
  const clusterMatches = collectClusterMatches(
    graph,
    seedMatches,
    finalKeys,
    dormantIds,
  );

  const result: QueryResult = {
    results: filtered,
    seedIds,
    exploredNodes: results.length,
    durationMs: Date.now() - startTime,
    seedCounts,
    ...(Object.keys(clusterMatches).length > 0 && { clusterMatches }),
    ...(dormantMatches > 0 && { dormantMatches }),
  };

  // 캐시 저장
  sharedQueryCache.set(seeds, options, graph.builtAt, result);

  return result;
}
