/**
 * @file mcpInsight.ts
 * @description 인사이트 수명 도구의 입출력 타입 — cite_insight, insight_lifecycle
 */
import type { InsightLifecycleConfig } from './insight.js';
import type { InsightStanding, InsightStatus } from './insightLifecycle.js';

/** cite_insight 입력 */
export interface CiteInsightInput {
  /** 인용한 인사이트 경로 (vault 상대) */
  path: string;
  /** 인사이트가 영향을 준 결정 */
  decision: string;
  /** 이 인사이트 때문에 버린 선택지. 비어 있으면 기여로 세지 않는다. */
  discarded: string[];
}

/** insight_lifecycle 입력 */
export interface InsightLifecycleInput {
  action: 'status' | 'keep' | 'restore' | 'reject';
  /** 대상 인사이트 경로 (vault 상대) — status 를 뺀 모든 동작에 필수 */
  path?: string;
}

/** 사건 한 건을 기록한 결과. 상태 필드는 기록에 성공했을 때만 존재한다. */
export interface InsightRecordResult extends Partial<InsightStanding> {
  success: boolean;
  path: string;
  message: string;
  /** 기록한 뒤의 시계 */
  clock?: number;
  /** 인용이 수명을 되돌렸는지 — cite_insight 에서만 */
  contributed?: boolean;
}

/** 현황에 싣는 인사이트 참조 */
export interface InsightLifecycleEntry extends InsightStanding {
  path: string;
  title: string;
}

/** insight_lifecycle status 응답 */
export interface InsightLifecycleReport {
  success: true;
  mode: InsightLifecycleConfig['mode'];
  ttl: number;
  /** 기여한 인용의 수 */
  clock: number;
  /** 기여하지 않은 것까지 포함한 인용의 수 */
  citations: number;
  /** 상태별 대상 문서 수 */
  counts: Record<InsightStatus, number>;
  /** 수명이 다해 잠들었다가 깨어난 횟수 */
  reawakened: number;
  /** 깨어난 횟수 ÷ (깨어난 횟수 + 지금 dormant). 잠든 적이 없으면 null. */
  reawakenedRatio: number | null;
  /** 잠든 인사이트 — 남은 수명이 적은 순, 상한 LIFECYCLE_LIST_CAP */
  asleep: InsightLifecycleEntry[];
  /** 지키는 인사이트 경로 — 상한 LIFECYCLE_LIST_CAP */
  kept: string[];
  /** 최근 기여 인용 — 새것부터, 상한 CONTRIBUTION_SAMPLE_SIZE */
  recentContributions: Array<{
    at: string;
    path: string;
    decision: string;
    discarded: string[];
  }>;
}
