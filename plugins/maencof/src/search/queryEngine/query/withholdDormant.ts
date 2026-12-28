/**
 * @file withholdDormant.ts
 * @description 잠든 인사이트를 활성 결과에서 뺀다. collapse·절단 전에 적용해야
 * 뺀 자리를 다음 문서가 채우고 maxResults 미달이 생기지 않는다.
 */
import type { NodeId } from '../../../types/common.js';
import type { ActivationResult } from '../../../types/graph.js';

/**
 * @param results - 다른 필터를 모두 통과한 활성 결과
 * @param dormantIds - 잠든 노드 id. 없으면 아무것도 빼지 않는다.
 * @returns 깨어 있는 결과와 뺀 건수
 */
export function withholdDormant(
  results: ActivationResult[],
  dormantIds: ReadonlySet<NodeId> | undefined,
): { awake: ActivationResult[]; dormantMatches: number } {
  if (!dormantIds) return { awake: results, dormantMatches: 0 };
  const awake = results.filter((r) => !dormantIds.has(r.nodeId));
  return { awake, dormantMatches: results.length - awake.length };
}
