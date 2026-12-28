import type { InsightConfig, InsightStats } from '../types/insight.js';

export const DEFAULT_INSIGHT_CONFIG: InsightConfig = {
  enabled: true,
  sensitivity: 'medium',
  max_captures_per_session: 10,
  notify: true,
  category_filter: {
    principle: true,
    refuted_premise: false,
    ephemeral_candidate: false,
  },
  lifecycle: { mode: 'off', ttl: 200 },
};

export const DEFAULT_INSIGHT_STATS: InsightStats = {
  total_captured: 0,
  l2_direct: 0,
  l5_captured: 0,
  l5_promoted: 0,
  l5_archived: 0,
  updatedAt: new Date().toISOString(),
};

export const PENDING_FILE = 'pending-insight-notification.json';

/** capture_insight 가 붙이는 출처 태그. 수명 관리 대상을 가르는 기준이기도 하다. */
export const AUTO_INSIGHT_TAG = 'auto-insight';

/** 수명 사건 기록 파일 이름. vault 의 `.maencof-meta/` 아래에 둔다. */
export const INSIGHT_EVENTS_FILE = 'insight-events.ndjson';

/** `insight_lifecycle` 현황이 싣는 경로 목록의 상한. 전체 수는 counts 가 알린다. */
export const LIFECYCLE_LIST_CAP = 50;

/** 현황에 싣는 최근 기여 인용의 수. 버린 선택지가 실제로 있었는지 사람이 표본으로 확인한다. */
export const CONTRIBUTION_SAMPLE_SIZE = 20;

export const SENSITIVITY_CRITERIA: Record<string, string> = {
  high: 'all opinions, experiences, discoveries, questions, conclusions, analogies, judgments. When in doubt, capture.',
  medium:
    'conclusions, deep experiences, significant discoveries, explicit judgments. Skip: simple opinions, incomplete questions, casual remarks.',
  low: 'only verified experience+conclusion pairs, established principles, major discoveries. Skip most.',
};
