/**
 * @file isLifecycleTarget.ts
 * @description 수명 관리 대상 문서인지 가른다.
 */
import { AUTO_INSIGHT_TAG } from '../../../constants/insight.js';
import { Layer } from '../../../types/common.js';
import type { KnowledgeNode } from '../../../types/graph.js';

/**
 * @param node - 레이어와 태그를 아는 문서
 * @returns L2이면서 자동 캡처 태그가 있으면 true. 사람이 직접 만든 문서는 false 다.
 */
export function isLifecycleTarget(
  node: Pick<KnowledgeNode, 'layer' | 'tags'>,
): boolean {
  return (
    node.layer === Layer.L2_DERIVED && node.tags.includes(AUTO_INSIGHT_TAG)
  );
}
