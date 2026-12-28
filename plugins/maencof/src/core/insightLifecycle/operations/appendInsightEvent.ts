/**
 * @file appendInsightEvent.ts
 * @description 수명 사건 한 건을 기록 파일 끝에 덧붙인다.
 */
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import type { InsightEventBody } from '../../../types/insightLifecycle.js';

import { insightEventsPath } from './insightEventsPath.js';
import { insightKey } from './insightKey.js';

/**
 * 한 사건을 한 번의 추가 쓰기로 남긴다. 읽고 고쳐 쓰지 않으므로 동시에 쓰는 세션의 줄을 지우지 않는다.
 * @param vaultPath - vault 루트 절대 경로. 메타 디렉터리가 없으면 만든다.
 * @param event - 시각을 뺀 사건. 경로는 기록 키로 통일된다.
 * @param now - 기록 시각
 * @throws 파일에 쓸 수 없을 때
 */
export function appendInsightEvent(
  vaultPath: string,
  event: InsightEventBody,
  now: Date = new Date(),
): void {
  const line = {
    at: now.toISOString(),
    ...event,
    path: insightKey(event.path),
    ...(event.type === 'moved' && { from: insightKey(event.from) }),
  };
  const filePath = insightEventsPath(vaultPath);
  mkdirSync(dirname(filePath), { recursive: true });
  // 앞의 줄바꿈은 줄바꿈 없이 끊긴 마지막 줄과 새 사건이 한 줄로 붙어 함께 버려지는 것을 막는다.
  appendFileSync(filePath, `\n${JSON.stringify(line)}\n`, 'utf-8');
}
