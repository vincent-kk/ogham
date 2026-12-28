/**
 * @file resolveDormantIds.ts
 * @description kg_search/kg_context 가 이번 호출에서 뺄 잠든 인사이트를 정한다.
 */
import { collectDormantIds } from '../../../core/insightLifecycle/index.js';
import type { NodeId } from '../../../types/common.js';
import type { KnowledgeGraph } from '../../../types/graph.js';

/**
 * @param graph - 지식 그래프
 * @param vaultRoot - vault 루트 절대 경로. 없으면 수명 설정을 알 수 없어 아무것도 빼지 않는다.
 * @param includeDormant - 호출자가 잠든 인사이트까지 요청했는지
 * @returns 뺄 노드 id. undefined 면 수명 관리가 없는 검색과 같다.
 */
export function resolveDormantIds(
  graph: KnowledgeGraph,
  vaultRoot: string | undefined,
  includeDormant: boolean | undefined,
): ReadonlySet<NodeId> | undefined {
  if (includeDormant === true || vaultRoot === undefined) return undefined;
  return collectDormantIds(vaultRoot, graph);
}
