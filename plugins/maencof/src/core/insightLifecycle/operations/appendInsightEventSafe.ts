/**
 * @file appendInsightEventSafe.ts
 * @description 문서 변경에 딸린 기록용 래퍼. 실패를 오류 로그로만 남긴다.
 */
import type { InsightEventBody } from '../../../types/insightLifecycle.js';
import { appendErrorLogSafe } from '../../errorLog/index.js';

import { appendInsightEvent } from './appendInsightEvent.js';

/**
 * 던지지 않는다. 문서가 이미 바뀐 뒤라서 기록 실패가 도구의 성공을 뒤집으면 안 된다.
 * @param vaultPath - vault 루트 절대 경로
 * @param event - 시각을 뺀 사건
 */
export function appendInsightEventSafe(
  vaultPath: string,
  event: InsightEventBody,
): void {
  try {
    appendInsightEvent(vaultPath, event);
  } catch (error) {
    appendErrorLogSafe(vaultPath, {
      hook: 'insight-lifecycle',
      error: String(error),
      timestamp: new Date().toISOString(),
    });
  }
}
