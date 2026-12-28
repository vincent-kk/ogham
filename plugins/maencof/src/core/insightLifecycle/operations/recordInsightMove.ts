/**
 * @file recordInsightMove.ts
 * @description 문서의 경로나 레이어가 바뀌어도 수명 기록이 끊기지 않게 잇는다.
 */
import { AUTO_INSIGHT_TAG } from '../../../constants/insight.js';
import type { KnowledgeNode } from '../../../types/graph.js';
import {
  buildKnowledgeNode,
  parseDocument,
} from '../../documentParser/index.js';

import { appendInsightEventSafe } from './appendInsightEventSafe.js';
import { insightKey } from './insightKey.js';
import { isLifecycleTarget } from './isLifecycleTarget.js';

/**
 * L2를 떠나는 변경도 적는다. 적지 않으면 되돌아왔을 때 사용자가 정한 보호와 물림이 사라진다.
 * @param vaultPath - vault 루트 절대 경로
 * @param before - 바뀌기 전의 문서. 형식이 깨져 있었으면 `node` 가 없고, 그때는 대상이 아니었던 것으로 본다.
 * @param after - 디스크에 쓴 문서. 경로가 같고 새로 대상이 되지도 않았으면 적지 않는다.
 */
export function recordInsightMove(
  vaultPath: string,
  before: { path: string; node: KnowledgeNode | undefined },
  after: { path: string; content: string },
): void {
  const { node } = buildKnowledgeNode(
    parseDocument(after.path, after.content, 0),
    { allowNonLayerPath: true },
  );
  if (!node) return;

  const wasTarget = before.node !== undefined && isLifecycleTarget(before.node);
  const born = isLifecycleTarget(node) && !wasTarget;
  const moved = insightKey(before.path) !== insightKey(after.path);
  const tagged = [before.node, node].some((doc) =>
    doc?.tags.includes(AUTO_INSIGHT_TAG),
  );
  if (!tagged || !(born || moved)) return;
  appendInsightEventSafe(vaultPath, {
    type: 'moved',
    path: after.path,
    from: before.path,
    ...(born && { born }),
  });
}
