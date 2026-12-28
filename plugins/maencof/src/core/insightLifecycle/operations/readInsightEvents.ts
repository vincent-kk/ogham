/**
 * @file readInsightEvents.ts
 * @description 수명 사건 기록을 줄 순서대로 읽는다.
 */
import { readFileSync } from 'node:fs';

import {
  type InsightEvent,
  InsightEventSchema,
} from '../../../types/insightLifecycle.js';

import { insightEventsPath } from './insightEventsPath.js';

/** 깨졌거나 모르는 형태의 줄은 빈 목록이 된다. */
function parseEventLine(line: string): InsightEvent[] {
  try {
    const parsed = InsightEventSchema.safeParse(JSON.parse(line));
    return parsed.success ? [parsed.data] : [];
  } catch {
    return [];
  }
}

/**
 * @param vaultPath - vault 루트 절대 경로
 * @returns 읽을 수 있는 사건 전부. 파일이 없거나 읽지 못하면 빈 목록이며 던지지 않는다.
 */
export function readInsightEvents(vaultPath: string): InsightEvent[] {
  try {
    return readFileSync(insightEventsPath(vaultPath), 'utf-8')
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .flatMap(parseEventLine);
  } catch {
    return [];
  }
}
