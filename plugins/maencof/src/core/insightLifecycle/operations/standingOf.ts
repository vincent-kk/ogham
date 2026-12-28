/**
 * @file standingOf.ts
 * @description 접은 결과에서 문서 하나의 상태를 찾는다.
 */
import type {
  InsightSnapshot,
  InsightStanding,
} from '../../../types/insightLifecycle.js';

import { evaluateStanding } from './evaluateStanding.js';
import { insightKey } from './insightKey.js';

/**
 * @param snapshot - 접은 결과
 * @param path - vault 상대 경로. 대상 문서인지는 호출자가 확인한다.
 * @returns 사건이 없는 경로도 시계 0에서 태어난 것으로 판정한다.
 */
export function standingOf(
  snapshot: InsightSnapshot,
  path: string,
): InsightStanding {
  return evaluateStanding(
    snapshot.records.get(insightKey(path)),
    snapshot.clock,
    snapshot.ttl,
  );
}
