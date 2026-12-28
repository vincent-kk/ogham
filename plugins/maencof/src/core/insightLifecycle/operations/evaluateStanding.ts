/**
 * @file evaluateStanding.ts
 * @description 접어 낸 기록 하나를 지금 시계에서 판정한다.
 */
import type {
  InsightRecord,
  InsightStanding,
} from '../../../types/insightLifecycle.js';

/** 사건이 없는 인사이트는 시계 0에서 태어난 것으로 본다. */
const UNRECORDED: InsightRecord = { resetAt: 0, hold: null };

/**
 * @param record - 접어 낸 기록. 사건이 없으면 undefined.
 * @param clock - 지금 시계
 * @param ttl - 수명
 * @returns 상태와 남은 수명. 고정하는 사건이 있으면 남은 수명과 무관하게 그 상태다.
 */
export function evaluateStanding(
  record: InsightRecord | undefined,
  clock: number,
  ttl: number,
): InsightStanding {
  const { resetAt, hold } = record ?? UNRECORDED;
  const remaining = ttl - (clock - resetAt);
  return { status: hold ?? (remaining > 0 ? 'active' : 'dormant'), remaining };
}
