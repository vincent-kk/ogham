/**
 * @file insightVault.ts
 * @description 수명 도구 테스트가 공유하는 디스크 vault.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { writeInsightConfig } from '../../../../core/insightStats/index.js';
import { DEFAULT_INSIGHT_CONFIG } from '../../../../types/insight.js';
import type { InsightLifecycleConfig } from '../../../../types/insight.js';

/** 빈 vault 를 만들고 루트 경로를 돌려준다. 지우는 일은 호출자가 한다. */
export function createVault(lifecycle: InsightLifecycleConfig): string {
  const root = mkdtempSync(join(tmpdir(), 'insight-vault-'));
  setLifecycle(root, lifecycle);
  return root;
}

export function setLifecycle(
  root: string,
  lifecycle: InsightLifecycleConfig,
): void {
  writeInsightConfig(root, { ...DEFAULT_INSIGHT_CONFIG, lifecycle });
}

/** 문서를 쓴다. 기본은 자동 캡처한 L2 인사이트다. */
export function writeDoc(
  root: string,
  path: string,
  { layer = 2, tags = ['auto-insight', 'topic'], extra = '' } = {},
): void {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `---\ncreated: 2026-01-01\nupdated: 2026-01-01\ntags: [${tags.join(', ')}]\nlayer: ${layer}\n${extra}---\n# ${path}\n\nBody.\n`,
  );
}
