/**
 * @file foldInsightEvents.ts
 * @description 사건 기록을 처음부터 접어 수명 상태를 계산한다. 파일도 시각도 읽지 않는다.
 */
import type {
  InsightEvent,
  InsightRecord,
  InsightSnapshot,
} from '../../../types/insightLifecycle.js';

import { evaluateStanding } from './evaluateStanding.js';
import { isContributingCite } from './isContributingCite.js';

/**
 * @param events - 기록된 순서의 사건
 * @param ttl - 수명. 시계 단위이며 1 이상이다.
 * @returns 시계와 경로별 기록. 같은 입력에는 언제나 같은 값이 나온다.
 */
export function foldInsightEvents(
  events: readonly InsightEvent[],
  ttl: number,
): InsightSnapshot {
  const records = new Map<string, InsightRecord>();
  let clock = 0;
  let citations = 0;
  let reawakened = 0;

  for (const event of events) {
    const { path } = event;
    const before = records.get(path);
    const hold = before?.hold ?? null;
    const wakes = (): number =>
      evaluateStanding(before, clock, ttl).status === 'dormant' ? 1 : 0;

    switch (event.type) {
      case 'captured':
        records.set(path, { resetAt: clock, hold: null });
        break;
      case 'cite':
        citations += 1;
        if (!isContributingCite(event)) break;
        reawakened += wakes();
        clock += 1;
        records.set(path, { resetAt: clock, hold });
        break;
      case 'rejected':
        if (hold !== 'kept')
          records.set(path, {
            resetAt: before?.resetAt ?? 0,
            hold: 'rejected',
          });
        break;
      case 'keep':
      case 'restore':
        reawakened += wakes();
        records.set(path, {
          resetAt: clock,
          hold: event.type === 'keep' ? 'kept' : null,
        });
        break;
      case 'moved': {
        const carried = records.get(event.from);
        records.delete(event.from);
        records.delete(path);
        if (event.born)
          records.set(path, { resetAt: clock, hold: carried?.hold ?? null });
        else if (carried) records.set(path, carried);
        break;
      }
    }
  }

  return { ttl, clock, citations, reawakened, records };
}
