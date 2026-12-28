/**
 * @file openInsight.ts
 * @description 수명 사건을 적기 전에 기능이 켜져 있고 대상 문서가 맞는지 확인한다.
 */
import { relative, sep } from 'node:path';

import {
  buildKnowledgeNode,
  parseDocument,
} from '../../../core/documentParser/index.js';
import {
  isLifecycleTarget,
  readInsightLifecycle,
  standingOf,
} from '../../../core/insightLifecycle/index.js';
import { resolveWithinVault } from '../../../core/pathGuard/index.js';
import { readVaultFile } from '../../../core/vaultScanner/index.js';
import type { InsightStatus } from '../../../types/insightLifecycle.js';

/** 사건을 적을 수 있는 인사이트, 또는 적을 수 없는 이유 */
export type InsightOpening =
  { path: string; status: InsightStatus } | { error: string };

/**
 * 그래프가 아니라 디스크의 문서로 판정한다. 방금 캡처한 인사이트도 색인을 기다리지 않는다.
 * @param vaultPath - vault 루트 절대 경로
 * @param path - 호출자가 준 문서 경로
 * @returns vault 상대 경로와 지금 상태. 꺼져 있거나, vault 밖이거나, 대상이 아니면 error.
 */
export async function openInsight(
  vaultPath: string,
  path: string,
): Promise<InsightOpening> {
  const { mode, snapshot } = readInsightLifecycle(vaultPath);
  if (mode === 'off')
    return {
      error:
        'The insight lifecycle is off, so nothing was recorded. Turn it on with the insight skill: --lifecycle shadow.',
    };

  const resolved = resolveWithinVault(vaultPath, path);
  if ('error' in resolved) return resolved;
  const vaultRelative = relative(vaultPath, resolved.absolutePath)
    .split(sep)
    .join('/');

  let content: string;
  try {
    content = await readVaultFile(vaultPath, vaultRelative);
  } catch {
    return { error: `File not found: ${path}` };
  }
  const { node } = buildKnowledgeNode(
    parseDocument(vaultRelative, content, 0),
    { allowNonLayerPath: true },
  );
  if (!node || !isLifecycleTarget(node))
    return {
      error: `Not an auto-captured L2 insight, so it has no lifespan to change: ${path}`,
    };
  return {
    path: vaultRelative,
    status: standingOf(snapshot, vaultRelative).status,
  };
}
