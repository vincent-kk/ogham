/**
 * @file insightGuard.ts
 * @description Insight Config 수동 타입 가드 (Zod-free)
 *
 * session-start / insight-injector hook에서 사용.
 * Zod를 import하지 않아 hook 번들 크기를 보전한다.
 * 타입 정의는 insight.ts의 Zod 스키마와 동기화 유지할 것.
 */
import { DEFAULT_INSIGHT_CONFIG } from '../constants/insight.js';

import type { InsightConfig, InsightLifecycleConfig } from './insight.js';

const SENSITIVITY_VALUES = ['high', 'medium', 'low'] as const;

const LIFECYCLE_MODES = ['off', 'shadow', 'active'] as const;

/**
 * 객체가 아닌 값에서는 어떤 필드도 읽히지 않으므로, 각 필드의 대체값이 곧 기본 설정이 된다.
 */
function fieldsOf(v: unknown): Record<string, unknown> {
  return (v ?? {}) as Record<string, unknown>;
}

function normalizeBoolean(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function normalizeChoice<T>(values: readonly T[], v: unknown, fallback: T): T {
  return values.find((known) => known === v) ?? fallback;
}

function normalizeInteger(v: unknown, min: number, fallback: number): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min
    ? v
    : fallback;
}

function normalizeCategoryFilter(v: unknown): InsightConfig['category_filter'] {
  const def = DEFAULT_INSIGHT_CONFIG.category_filter;
  const obj = fieldsOf(v);
  return {
    principle: normalizeBoolean(obj.principle, def.principle),
    refuted_premise: normalizeBoolean(obj.refuted_premise, def.refuted_premise),
    ephemeral_candidate: normalizeBoolean(
      obj.ephemeral_candidate,
      def.ephemeral_candidate,
    ),
  };
}

function normalizeLifecycle(v: unknown): InsightLifecycleConfig {
  const def = DEFAULT_INSIGHT_CONFIG.lifecycle;
  const obj = fieldsOf(v);
  return {
    mode: normalizeChoice(LIFECYCLE_MODES, obj.mode, def.mode),
    ttl: normalizeInteger(obj.ttl, 1, def.ttl),
  };
}

/**
 * 부분 필드 누락 시 DEFAULT_INSIGHT_CONFIG로 채워주는 정규화 헬퍼.
 * Zod 스키마의 .default(...) 흐름을 수동으로 재현한다.
 */
export function normalizeInsightConfig(raw: unknown): InsightConfig {
  const obj = fieldsOf(raw);
  return {
    enabled: normalizeBoolean(obj.enabled, DEFAULT_INSIGHT_CONFIG.enabled),
    sensitivity: normalizeChoice(
      SENSITIVITY_VALUES,
      obj.sensitivity,
      DEFAULT_INSIGHT_CONFIG.sensitivity,
    ),
    max_captures_per_session: normalizeInteger(
      obj.max_captures_per_session,
      0,
      DEFAULT_INSIGHT_CONFIG.max_captures_per_session,
    ),
    notify: normalizeBoolean(obj.notify, DEFAULT_INSIGHT_CONFIG.notify),
    category_filter: normalizeCategoryFilter(obj.category_filter),
    lifecycle: normalizeLifecycle(obj.lifecycle),
  };
}
