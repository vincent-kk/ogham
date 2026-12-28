/**
 * @file collectDormantIds.ts
 * @description 검색 결과에서 뺄 잠든 인사이트를 모은다.
 */
import type { NodeId } from '../../../types/common.js';
import type { KnowledgeGraph } from '../../../types/graph.js';
import { readInsightConfig } from '../../insightStats/index.js';

import { foldInsightEvents } from './foldInsightEvents.js';
import { listInsightStandings } from './listInsightStandings.js';
import { readInsightEvents } from './readInsightEvents.js';

/**
 * @param vaultPath - vault 루트 절대 경로
 * @param graph - 지식 그래프
 * @returns 잠든 노드 id. `active` 가 아니면 undefined 이고, 이때 사건 기록을 읽지 않는다.
 */
export function collectDormantIds(
  vaultPath: string,
  graph: KnowledgeGraph,
): ReadonlySet<NodeId> | undefined {
  const { mode, ttl } = readInsightConfig(vaultPath).lifecycle;
  if (mode !== 'active') return undefined;
  const snapshot = foldInsightEvents(readInsightEvents(vaultPath), ttl);
  return new Set(
    listInsightStandings(graph, snapshot)
      .filter(({ status }) => status === 'dormant' || status === 'rejected')
      .map(({ node }) => node.id),
  );
}
