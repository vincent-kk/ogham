/**
 * @file isContributingCite.ts
 * @description 결정에 기여한 인용인지 가른다.
 */
import type { InsightEvent } from '../../../types/insightLifecycle.js';

/**
 * @param event - 기록에서 읽은 사건
 * @returns 버린 선택지가 하나라도 적힌 인용이면 true. 공백만 있는 항목은 적지 않은 것으로 본다.
 */
export function isContributingCite(
  event: InsightEvent,
): event is Extract<InsightEvent, { type: 'cite' }> {
  return (
    event.type === 'cite' &&
    event.discarded.some((option) => option.trim().length > 0)
  );
}
