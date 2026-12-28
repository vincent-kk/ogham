/**
 * @file insightLifecycle.ts
 * @description insight_lifecycle 도구 핸들러 — 수명 현황, 보호, 복귀, 물림.
 */
import { z } from 'zod';

import { readInsightLifecycle } from '../../../core/insightLifecycle/index.js';
import type { KnowledgeGraph } from '../../../types/graph.js';
import type {
  InsightLifecycleInput,
  InsightLifecycleReport,
  InsightRecordResult,
} from '../../../types/mcp.js';
import { openInsight } from '../helpers/openInsight.js';
import { recordInsightEvent } from '../helpers/recordInsightEvent.js';

import { buildLifecycleReport } from './helpers/buildLifecycleReport.js';

export const insightLifecycleInputSchema = z.object({
  action: z
    .enum(['status', 'keep', 'restore', 'reject'])
    .describe(
      'status: report the clock, counts, sleeping insights and recent contributions. keep: never let this insight sleep. restore: release keep or reject and start a full lifespan. reject: put the losing insight of a settled conflict to sleep.',
    ),
  path: z
    .string()
    .optional()
    .describe(
      'Path of the auto-captured L2 insight (relative to vault). Required for keep, restore and reject.',
    ),
});

/** 동작별로 남기는 사건과 응답 문구 */
const DECISIONS = {
  keep: { type: 'keep', message: 'Kept. This insight will not sleep.' },
  restore: {
    type: 'restore',
    message: 'Restored with a full lifespan.',
  },
  reject: {
    type: 'rejected',
    message: 'Asleep until the user restores it. The file is unchanged.',
  },
} as const;

/**
 * @param vaultPath - vault 루트 절대 경로
 * @param input - 동작과 대상 경로
 * @param graph - 지식 그래프. `status` 에만 필요하다.
 * @returns 현황 또는 기록 결과. 입력이나 대상이 맞지 않으면 `success: false` 이고 기록하지 않는다.
 * @throws 기록 파일에 쓸 수 없을 때
 */
export async function handleInsightLifecycle(
  vaultPath: string,
  input: InsightLifecycleInput,
  graph: KnowledgeGraph | null,
): Promise<InsightLifecycleReport | InsightRecordResult> {
  const refuse = (message: string): InsightRecordResult => ({
    success: false,
    path: input.path ?? '',
    message,
  });

  if (input.action === 'status')
    return graph
      ? buildLifecycleReport(readInsightLifecycle(vaultPath), graph)
      : refuse('Index not built. Please run /maencof:build first.');

  if (!input.path) return refuse(`${input.action} requires path.`);
  const insight = await openInsight(vaultPath, input.path);
  if ('error' in insight) return refuse(insight.error);
  if (input.action === 'reject' && insight.status === 'kept')
    return refuse(
      'The user asked to keep this insight, so it cannot sleep. Restore it first to release the protection.',
    );

  const { type, message } = DECISIONS[input.action];
  return recordInsightEvent(vaultPath, { type, path: insight.path }, message);
}
