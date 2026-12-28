/**
 * @file buildLifecycleReport.ts
 * @description 접은 수명 상태와 그래프를 현황 응답으로 정리한다.
 */
import {
  CONTRIBUTION_SAMPLE_SIZE,
  LIFECYCLE_LIST_CAP,
} from '../../../../constants/insight.js';
import {
  isContributingCite,
  listInsightStandings,
  type readInsightLifecycle,
} from '../../../../core/insightLifecycle/index.js';
import type { KnowledgeGraph } from '../../../../types/graph.js';
import type { InsightLifecycleReport } from '../../../../types/mcp.js';

/**
 * @param reading - vault 에서 읽은 모드, 사건, 접은 결과
 * @param graph - 대상 문서를 찾을 지식 그래프
 * @returns 상태별 수와 상한을 적용한 목록
 */
export function buildLifecycleReport(
  reading: ReturnType<typeof readInsightLifecycle>,
  graph: KnowledgeGraph,
): InsightLifecycleReport {
  const { mode, events, snapshot } = reading;
  const { ttl, clock, citations, reawakened } = snapshot;
  const listings = listInsightStandings(graph, snapshot);
  const counts = { active: 0, kept: 0, dormant: 0, rejected: 0 };
  for (const { status } of listings) counts[status] += 1;
  const sleeps = reawakened + counts.dormant;

  return {
    success: true,
    mode,
    ttl,
    clock,
    citations,
    counts,
    reawakened,
    reawakenedRatio: sleeps > 0 ? reawakened / sleeps : null,
    asleep: listings
      .filter(({ status }) => status === 'dormant' || status === 'rejected')
      .sort((a, b) => a.remaining - b.remaining)
      .slice(0, LIFECYCLE_LIST_CAP)
      .map(({ node, status, remaining }) => ({
        path: node.path,
        title: node.title,
        status,
        remaining,
      })),
    kept: listings
      .filter(({ status }) => status === 'kept')
      .slice(0, LIFECYCLE_LIST_CAP)
      .map(({ node }) => node.path),
    recentContributions: events
      .filter(isContributingCite)
      .slice(-CONTRIBUTION_SAMPLE_SIZE)
      .reverse()
      .map(({ at, path, decision, discarded }) => ({
        at,
        path,
        decision,
        discarded,
      })),
  };
}
