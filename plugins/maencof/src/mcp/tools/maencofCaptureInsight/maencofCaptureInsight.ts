import { z } from 'zod';

import { AUTO_INSIGHT_TAG } from '../../../constants/insight.js';
import { appendInsightEventSafe } from '../../../core/insightLifecycle/index.js';
import {
  appendPendingCapture,
  getSessionCaptureCount,
  incrementInsightStats,
  readInsightConfig,
} from '../../../core/insightStats/index.js';
import type { InsightCategoryFilter } from '../../../types/insight.js';
import type { MaencofCrudResult } from '../../../types/mcp.js';
import { handleMaencofCreate } from '../maencofCreate/index.js';

/** Capture-insight category — maps to InsightCategoryFilter keys. */
export const InsightCategoryEnum = z
  .enum(['principle', 'refuted_premise', 'ephemeral_candidate'])
  .describe(
    'Capture category — controls which config.category_filter flag gates this capture. ' +
      'principle (default, accept on by default), refuted_premise (rejected Socratic premise, default reject), ' +
      'ephemeral_candidate (discarded ToT candidate, default reject).',
  );

export type InsightCategory = z.infer<typeof InsightCategoryEnum>;

export const captureInsightInputSchema = z.object({
  title: z.string().describe('Concise title summarizing the insight'),
  content: z.string().describe('Insight content in markdown format'),
  layer: z
    .literal(2)
    .or(z.literal(5))
    .describe(
      'Target layer (2=Derived for an internalized insight/principle, 5=Context buffer inbox for an unclassified fragment worth keeping)',
    ),
  tags: z
    .array(z.string())
    .min(1)
    .describe('Topic tags (auto-insight tag is auto-added)'),
  context: z
    .string()
    .optional()
    .describe('Brief conversation context that triggered this insight'),
  category: InsightCategoryEnum.optional(),
});

export type CaptureInsightArgs = z.infer<typeof captureInsightInputSchema>;

export async function handleCaptureInsight(
  vaultPath: string,
  args: CaptureInsightArgs,
  sessionId?: string,
): Promise<MaencofCrudResult> {
  // 1. Check session capture limit
  const config = readInsightConfig(vaultPath);
  if (config.max_captures_per_session > 0) {
    const count = getSessionCaptureCount(vaultPath);
    if (count >= config.max_captures_per_session)
      return {
        success: false,
        path: '',
        message: `Session capture limit (${config.max_captures_per_session}) reached. Use the insight skill with --max N to increase it.`,
      };
  }

  // 1.5. Check category_filter — reject if the requested category is not allowed
  const category: keyof InsightCategoryFilter = args.category ?? 'principle';
  if (config.category_filter[category] === false)
    return {
      success: false,
      path: '',
      message: `Category "${category}" is rejected by config.category_filter. Use the insight skill with --category ${categoryFlag(category)} --accept to allow.`,
    };

  // 2. Auto-inject auto-insight tag
  const tags = args.tags.includes(AUTO_INSIGHT_TAG)
    ? args.tags
    : [AUTO_INSIGHT_TAG, ...args.tags];

  // 3. Build content with optional context section
  let fullContent = args.content;
  if (args.context)
    fullContent = `## Context\n\n${args.context}\n\n${fullContent}`;

  // 4. Delegate to existing create handler. Layer 5 is the flat unclassified
  //    buffer — it takes no sub-layer.
  const result = await handleMaencofCreate(vaultPath, {
    layer: args.layer as 2 | 5,
    ...(args.layer === 5 && { buffer_type: 'conversation' as const }),
    tags,
    content: fullContent,
    title: args.title,
  });

  // 5. Post-capture bookkeeping (only on success). The enriched message is the
  //    capture-time notification channel; the next-session SessionStart notice
  //    covers cross-session aggregation.
  if (result.success) {
    incrementInsightStats(vaultPath, args.layer as 2 | 5);
    appendPendingCapture(
      vaultPath,
      { path: result.path, title: args.title, layer: args.layer as 2 | 5 },
      sessionId ?? 'unknown',
    );
    appendInsightEventSafe(vaultPath, { type: 'captured', path: result.path });
    const pendingCount = getSessionCaptureCount(vaultPath);
    return {
      ...result,
      message: `${result.message} Session captures pending review: ${pendingCount} — the insight skill's --recent view lists them.`,
    };
  }

  return result;
}

/**
 * Map an internal category key to the user-facing `--category` flag value
 * used by `/maencof:insight`.
 */
function categoryFlag(category: keyof InsightCategoryFilter): string {
  switch (category) {
    case 'principle':
      return 'principle';
    case 'refuted_premise':
      return 'refuted';
    case 'ephemeral_candidate':
      return 'ephemeral';
  }
}
