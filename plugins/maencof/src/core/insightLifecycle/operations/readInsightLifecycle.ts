/**
 * @file readInsightLifecycle.ts
 * @description vault 의 설정과 기록을 읽어 지금의 수명 상태를 만든다.
 */
import type { InsightLifecycleConfig } from '../../../types/insight.js';
import type {
  InsightEvent,
  InsightSnapshot,
} from '../../../types/insightLifecycle.js';
import { readInsightConfig } from '../../insightStats/index.js';

import { foldInsightEvents } from './foldInsightEvents.js';
import { readInsightEvents } from './readInsightEvents.js';

/** 한 번 읽어 얻은 모드, 사건, 접은 결과 */
export interface InsightLifecycleReading {
  mode: InsightLifecycleConfig['mode'];
  events: InsightEvent[];
  snapshot: InsightSnapshot;
}

/**
 * @param vaultPath - vault 루트 절대 경로
 * @returns 모드와 무관하게 계산한 상태. 설정이나 기록이 없으면 기본 설정과 시계 0이다.
 */
export function readInsightLifecycle(
  vaultPath: string,
): InsightLifecycleReading {
  const { mode, ttl } = readInsightConfig(vaultPath).lifecycle;
  const events = readInsightEvents(vaultPath);
  return { mode, events, snapshot: foldInsightEvents(events, ttl) };
}
