/**
 * @file recordInsightEvent.ts
 * @description 수명 사건을 적고, 적은 뒤의 상태로 응답을 만든다.
 */
import {
  appendInsightEvent,
  readInsightLifecycle,
  standingOf,
} from '../../../core/insightLifecycle/index.js';
import type { InsightEventBody } from '../../../types/insightLifecycle.js';
import type { InsightRecordResult } from '../../../types/mcp.js';

/**
 * @param vaultPath - vault 루트 절대 경로
 * @param event - `openInsight` 로 확인한 문서의 사건
 * @param message - 호출자에게 보일 설명
 * @returns 기록을 다시 접어 얻은 상태와 시계
 * @throws 기록 파일에 쓸 수 없을 때. 적지 못한 사건을 성공으로 알리지 않는다.
 */
export function recordInsightEvent(
  vaultPath: string,
  event: InsightEventBody,
  message: string,
): InsightRecordResult {
  appendInsightEvent(vaultPath, event);
  const { snapshot } = readInsightLifecycle(vaultPath);
  return {
    success: true,
    path: event.path,
    message,
    ...standingOf(snapshot, event.path),
    clock: snapshot.clock,
  };
}
