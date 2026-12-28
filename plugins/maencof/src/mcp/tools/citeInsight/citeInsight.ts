/**
 * @file citeInsight.ts
 * @description cite_insight 도구 핸들러 — 결정에 쓰인 인사이트를 기록한다.
 */
import { z } from 'zod';

import type {
  CiteInsightInput,
  InsightRecordResult,
} from '../../../types/mcp.js';
import { openInsight } from '../helpers/openInsight.js';
import { recordInsightEvent } from '../helpers/recordInsightEvent.js';

export const citeInsightInputSchema = z.object({
  path: z
    .string()
    .describe('Path of the auto-captured L2 insight (relative to vault)'),
  decision: z
    .string()
    .trim()
    .min(1)
    .describe('The decision this insight took part in, in one sentence'),
  discarded: z
    .array(z.string())
    .describe(
      'Options that were really on the table and that you dropped because of this insight. Pass an empty array when it ruled nothing out; the citation is then logged without extending the lifespan.',
    ),
});

/**
 * @param vaultPath - vault 루트 절대 경로
 * @param args - 인용한 문서, 결정, 버린 선택지. 공백뿐인 선택지는 적지 않는다.
 * @returns 기록한 뒤의 상태. 꺼져 있거나 대상이 아니면 `success: false` 이고 기록하지 않는다.
 * @throws 기록 파일에 쓸 수 없을 때
 */
export async function handleCiteInsight(
  vaultPath: string,
  args: CiteInsightInput,
): Promise<InsightRecordResult> {
  const insight = await openInsight(vaultPath, args.path);
  if ('error' in insight)
    return { success: false, path: args.path, message: insight.error };

  const discarded = args.discarded
    .map((option) => option.trim())
    .filter((option) => option.length > 0);
  const contributed = discarded.length > 0;
  const outcome = contributed
    ? 'Contribution recorded.'
    : 'Citation logged. It names no discarded option, so the lifespan is unchanged.';
  const held =
    insight.status === 'rejected'
      ? ' This insight lost a conflict and stays asleep until the user restores it.'
      : '';
  return {
    ...recordInsightEvent(
      vaultPath,
      {
        type: 'cite',
        path: insight.path,
        decision: args.decision,
        discarded,
      },
      outcome + held,
    ),
    contributed,
  };
}
