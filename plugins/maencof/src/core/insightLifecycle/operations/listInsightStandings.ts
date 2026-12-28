/**
 * @file listInsightStandings.ts
 * @description 그래프의 수명 관리 대상을 모두 판정한다.
 */
import type { KnowledgeGraph, KnowledgeNode } from '../../../types/graph.js';
import type {
  InsightSnapshot,
  InsightStanding,
} from '../../../types/insightLifecycle.js';

import { isLifecycleTarget } from './isLifecycleTarget.js';
import { standingOf } from './standingOf.js';

/** 판정한 인사이트 하나 */
export interface InsightListing extends InsightStanding {
  node: KnowledgeNode;
}

/**
 * @param graph - 지식 그래프. 바꾸지 않는다.
 * @param snapshot - 접은 결과
 * @returns 대상 문서만 그래프 순서대로 담는다.
 */
export function listInsightStandings(
  graph: KnowledgeGraph,
  snapshot: InsightSnapshot,
): InsightListing[] {
  return [...graph.nodes.values()]
    .filter(isLifecycleTarget)
    .map((node) => ({ node, ...standingOf(snapshot, node.path) }));
}
