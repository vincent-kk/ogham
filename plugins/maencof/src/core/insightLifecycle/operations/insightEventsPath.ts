/**
 * @file insightEventsPath.ts
 * @description 수명 사건 기록 파일의 위치.
 */
import { join } from 'node:path';

import { MAENCOF_META_DIR } from '../../../constants/directories.js';
import { INSIGHT_EVENTS_FILE } from '../../../constants/insight.js';

/**
 * @param vaultPath - vault 루트 절대 경로
 * @returns 기록 파일의 절대 경로. 파일이 있는지는 확인하지 않는다.
 */
export function insightEventsPath(vaultPath: string): string {
  return join(vaultPath, MAENCOF_META_DIR, INSIGHT_EVENTS_FILE);
}
