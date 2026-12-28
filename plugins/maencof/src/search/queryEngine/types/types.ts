/**
 * @file types.ts
 * @description queryEngine 공개 타입 — 시드 매칭, 튜닝 오버라이드, 검색 옵션/결과.
 */
import type { NodeId, SubLayer } from '../../../types/common.js';
import type { ActivationResult } from '../../../types/graph.js';

/** 시드 매칭 유형 — 'compound-or' 는 compound 시드 분해 OR 폴백이 새로 유입시킨 부분 매칭 */
export type MatchType =
  | 'path-exact'
  | 'title-exact'
  | 'title-word'
  | 'tag-exact'
  | 'tag-prefix'
  | 'compound-or';

/** 매칭 품질이 포함된 시드 */
export interface ScoredSeed {
  nodeId: NodeId;
  matchScore: number;
  matchType: MatchType;
}

/** resolveSeedNodes 결과 — 채택 시드와 시드별 어휘 매칭 계수 */
export interface ResolvedSeedNodes {
  /** 매칭 품질이 포함된 시드 노드 목록 */
  scored: ScoredSeed[];
  /** 입력 seed 원문 → 어휘 매칭 노드 수 (시드 budget 캡 이전). 0 = 미해석. 키는 첫 등장 순서. */
  seedCounts: Record<string, number>;
  /** 시드별 어휘 매칭 후보 집합(시드 budget 캡 이전) — 입력 seeds 와 같은 순서. path/미해석 시드는 빈 집합. 지목(R8) 판정용. */
  seedMatches: ReadonlySet<NodeId>[];
}

/**
 * QGA-SA 매직넘버 오버라이드 — 수렴 실험(eval 스윕) 전용.
 * 미지정 필드는 constants/spreadingActivation.ts 기본값을 따른다.
 * 라이브 MCP 도구는 이 필드를 노출하지 않는다 (튜닝 확정 시 상수로 승격).
 */
export interface QgaTuning {
  /** 반복 횟수 T (지정 시 maxHops 매핑보다 우선) */
  iterations?: number;
  /** 갱신 임계값 τ */
  updateThreshold?: number;
  /** lexical 게이트 하한 γ */
  gateFloor?: number;
  /** 전역 감쇠 스케일 α_base */
  alphaBase?: number;
  /** compound 분해 OR 폴백 점수 (COMPOUND_OR_MATCH_SCORE 오버라이드) */
  compoundOrScore?: number;
}

/** QueryEngine 검색 옵션 */
export interface QueryOptions {
  /** 최대 결과 수 (기본: 10) */
  maxResults?: number;
  /** v1 SA 감쇠 인자 — v1 은퇴로 무시됨 (MCP 스키마 호환용 유지; 아카이브 참조) */
  decay?: number;
  /** v1 발화 임계값 — v1 은퇴로 무시됨 (MCP 스키마 호환용 유지; 아카이브 참조) */
  threshold?: number;
  /** 탐색 반경 — QGA 반복 횟수 T로 매핑 (≤3→2, 5→3, ≥7→4; 기본: 5→3) */
  maxHops?: number;
  /** Layer 필터 (미지정 시 전체 Layer) */
  layerFilter?: number[];
  /** 서브레이어 pre-filter — layerFilter 와 같은 위치(SA 후·collapse·절단 전)에서 적용 */
  subLayerFilter?: SubLayer;
  /** updated 시간창 하한 (YYYY-MM-DD, inclusive; 단독 지정 시 updated_after 의미) */
  since?: string;
  /** updated 시간창 상한 (YYYY-MM-DD, inclusive) */
  until?: string;
  /** 결과에서 뺄 잠든 인사이트 — collapse·절단 전에 적용한다. path-exact 시드는 대상이 아니다. */
  dormantIds?: ReadonlySet<NodeId>;
  /** 매직넘버 수렴 실험용 파라미터 오버라이드 (캐시 키에 포함) */
  tuning?: QgaTuning;
}

/** 검색 결과 */
export interface QueryResult {
  /** 활성화된 노드 목록 (score 내림차순) */
  results: ActivationResult[];
  /** 시드로 사용된 노드 ID 목록. path-exact 시드만 결과에서 제외되며, 키워드/태그 매칭 시드는 results에도 포함될 수 있다. */
  seedIds: NodeId[];
  /** 탐색된 총 노드 수 */
  exploredNodes: number;
  /** 검색 소요 시간 (ms) */
  durationMs: number;
  /** 입력 seed 원문 → 어휘 매칭 노드 수. 0 = 미해석. 캐시 결과에도 항상 실린다. */
  seedCounts: Record<string, number>;
  /** 시드 어휘 매칭(캡 이전)이 닿은 결과 내 클러스터 → 매칭 멤버 id (R10 트리거). 접촉 없으면 부재. */
  clusterMatches?: Record<string, NodeId[]>;
  /** 잠들어서 뺀 활성 노드 수 (collapse·절단 전). 뺀 것이 있을 때만 존재. */
  dormantMatches?: number;
}
