/**
 * @file mcpKg.ts
 * @description Knowledge Graph 도구 입출력 스키마 — kg_search, kg_navigate, kg_context, kg_status, kg_suggest_links, kg_timeline
 */
import type { KgContextScope } from '../constants/kgContext.js';

import type { Layer, SubLayer } from './common.js';
import type { KnowledgeNode } from './graph.js';

/** Disk inventory filters; continuation is bound to these filters and the disk snapshot. */
export interface KgInventoryInput {
  /** Contained directory prefix or exact document path. */
  path_prefix?: string;
  /** Active layers to enumerate; empty means all. */
  layer_filter?: Layer[];
  /** Opaque continuation returned by the previous page. */
  cursor?: string;
  /** Page size from 1 through 200; default 100. */
  limit?: number;
}

/** Disk document metadata; malformed documents retain their path and parse error. */
export interface KgInventoryItem {
  /** Vault-relative canonical scanner path. */
  path: string;
  /** Modification time in milliseconds. */
  mtime: number;
  /** Layer derived from the containing directory. */
  layer?: Layer;
  /** Validated title when available. */
  title?: string;
  /** Validated sub-layer when available. */
  sub_layer?: SubLayer;
  /** Validated short summary when available. */
  gist?: string;
  /** Existing tags, never used for enumeration. */
  tags?: string[];
  /** Parse failure without dropping the document. */
  parse_error?: string;
}

/** A deterministic page independent of graph freshness. */
export interface KgInventoryResult {
  /** Current page of documents. */
  items: KgInventoryItem[];
  /** Number of paths matching the filters. */
  total: number;
  /** Fingerprint of all active paths, sizes and modification times. */
  snapshot_id: string;
  /** Absent at the end of the enumeration. */
  next_cursor?: string;
  /** Non-fatal metadata issues in this page. */
  warnings?: string[];
}

/** kg_search 입력 */
export interface KgSearchInput {
  /** 시드 노드 (경로 또는 키워드). `cluster` 와 상호 배타 — 둘 중 정확히 하나 필수 */
  seed?: string[];
  /** 접힌 클러스터 열기 — SA 없이 해당 cluster_key 전역 멤버를 updated 내림차순으로 반환. `seed` 와 상호 배타 */
  cluster?: string;
  /** cluster 모드 전용 주제 필터 — 멤버 title·tags 대소문자 무시 부분매칭, 절단 전 적용. seed 모드에는 적용되지 않는다 */
  match?: string;
  /** 최대 반환 수 (기본 10) */
  max_results?: number;
  /** cluster 모드 전용 페이징 시작 위치 — 필터·정렬 후 건너뛸 멤버 수 (기본 0). seed 모드에는 적용되지 않는다 */
  offset?: number;
  /** 감쇠 인자 (기본 0.7) */
  decay?: number;
  /** 발화 임계값 (기본 0.1) */
  threshold?: number;
  /** 최대 홉 수 (기본 5) */
  max_hops?: number;
  /** updated 시간창 하한 (YYYY-MM-DD, inclusive; 단독 = updated_after) */
  since?: string;
  /** updated 시간창 상한 (YYYY-MM-DD, inclusive) */
  until?: string;
  /** Layer 필터 */
  layer_filter?: Layer[];
  /** 서브레이어 필터 */
  sub_layer?: SubLayer;
  /** 시드→노드 hop 경로(trace) 포함 여부 (기본 false) */
  include_trace?: boolean;
  /** 본문 전문(content) 포함 여부 (기본 false) — 파일 Read 가 막힌 샌드박스 소비자용 */
  include_content?: boolean;
  /** 잠든 인사이트도 결과에 넣는다 (기본 false). 두 모드 모두에 적용된다. */
  include_dormant?: boolean;
}

/** kg_navigate 입력 */
export interface KgNavigateInput {
  /** 대상 노드 경로 */
  path: string;
  /** 인바운드 링크 포함 (기본 true) */
  include_inbound?: boolean;
  /** 아웃바운드 링크 포함 (기본 true) */
  include_outbound?: boolean;
  /** 부모/자식 포함 (기본 true) */
  include_hierarchy?: boolean;
  /** 형제 목록 상한(MAX_NAVIGATE_SIBLINGS) 해제 — 대형 폴더 전체 열람용 (기본 false) */
  include_all_siblings?: boolean;
}

/** kg_context 입력 */
export interface KgContextInput {
  /** 검색 쿼리 */
  query: string;
  /** 토큰 예산 (기본 2000) */
  token_budget?: number;
  /** 상위 N개 전문 포함 (기본 false) */
  include_full?: boolean;
  /** updated 시간창 하한 (YYYY-MM-DD, inclusive; 단독 = updated_after) */
  since?: string;
  /** updated 시간창 상한 (YYYY-MM-DD, inclusive) */
  until?: string;
  /** Layer 필터 (예산 소비 전 pre-filter) */
  layer_filter?: Layer[];
  /** 서브레이어 필터 (예산 소비 전 pre-filter) */
  sub_layer?: SubLayer;
  /** 탐색 폭 (기본 'balanced' — 미지정 시 기존 동작과 동일) */
  scope?: KgContextScope;
  /** 조립 markdown 포함 여부 (기본 true). false 면 선택 문서 목록(documents)만 반환 */
  include_content?: boolean;
  /** 잠든 인사이트도 후보에 넣는다 (기본 false) */
  include_dormant?: boolean;
}

/** kg_status 입력 */
export interface KgStatusInput {
  /** LINK 고립 노드 경로 목록 포함 여부 (기본 false; MAX_LINK_ORPHAN_PATHS 상한) */
  include_orphan_paths?: boolean;
}

/** 클러스터 자동 확장(R10) 항목 — 대표 밖 클러스터 멤버의 참조 메타 */
export interface ClusterExpansionEntry {
  /** 문서 경로 (vault 상대) */
  path: string;
  /** 문서 제목 */
  title: string;
  /** updated 날짜 (YYYY-MM-DD) */
  updated: string;
  /** 시드 어휘 매칭 멤버일 때만 true — 목록 선두 정렬의 근거 */
  matched?: boolean;
}

/** kg_search 결과 항목 — ActivationResult 에 노드 참조 메타를 입힌 응답 전용 형태 */
export interface KgSearchResultItem {
  /** 문서 경로 (vault 상대) */
  path: string;
  /** 활성화 점수 (0.0 ~ 1.0) */
  score: number;
  /** 시드로부터의 홉 거리 */
  hops: number;
  /** 문서 제목 */
  title: string;
  /** frontmatter 태그 */
  tags: string[];
  /** 한 줄 요약 (frontmatter gist, 있을 때만) */
  gist?: string;
  /** 시드→노드 hop 경로 (include_trace: true 일 때만) */
  trace?: string[];
  /** 본문 전문 (include_content: true 이고 파일을 읽을 수 있을 때만) */
  content?: string;
  /** updated 날짜 (YYYY-MM-DD) — cluster 열거 모드에서만. 정렬 키를 그대로 노출한다 */
  updated?: string;
  /** 서고(99_Archive) 멤버 여부 — cluster 열거 모드에서 그래프 노드가 아닌 항목에만 true */
  archived?: boolean;
  /** 클러스터 키 — 이 항목이 클러스터 소속일 때. kg_search { cluster } 로 전 멤버를 연다 */
  clusterKey?: string;
  /** 이 응답에서 대표 뒤로 접힌 문서 수 (1건 이상 접혔을 때만) — 전역 총원은 cluster 열기의 clusterSize */
  collapsedCount?: number;
  /** 접힌 활성 멤버 path 목록 (score 내림차순, 상한 5; R9) — expansion 이 있으면 생략 */
  collapsedMembers?: string[];
  /** 시드 접촉 클러스터 자동 확장 (R10) — 대표 제외, matched-first → updated 내림차순, 상한 10 */
  expansion?: ClusterExpansionEntry[];
  /** expansion 상한 초과분 남은 수 — 초과가 있을 때만 */
  expansionOmitted?: number;
}

/** seed(어휘 입력) 해석 메타데이터 — kg_search/kg_context 는 항상, kg_suggest_links 는 tags 제공 시 싣는다 */
export interface SeedResolution {
  /** 해석된 입력 항목 원문 → 어휘 매칭 건수 (kg_search/kg_context: 노드 수, kg_suggest_links: 태그 보유 문서 수) */
  resolved: Record<string, number>;
  /** 어떤 노드에도 매칭되지 않은 입력 항목 원문 (입력 순서, 중복 제거) — 전부 해석 시 키 부재 */
  unresolved?: string[];
}

/** kg_search 응답 */
export interface KgSearchResult {
  /** 검색 결과 목록 (점수 내림차순) */
  results: KgSearchResultItem[];
  /** 검색 소요 시간 (ms) */
  durationMs: number;
  /** 탐색된 총 노드 수 */
  exploredNodes: number;
  /** seed 해석 메타데이터 — 항상 실린다. results 는 resolved seed 만 반영한다. cluster 모드는 `{ resolved: {} }` */
  seedResolution: SeedResolution;
  /** 열린 클러스터 키 — cluster 모드에서만 */
  cluster?: string;
  /** 클러스터 전역 총원 — cluster 모드에서만 */
  clusterSize?: number;
  /** MAX_CLUSTER_ENUMERATION 절단이 일어났을 때만 true — cluster 모드 전용 */
  truncated?: boolean;
  /** 잠들어서 뺀 인사이트 수 (접기·절단 전). 뺀 것이 있을 때만 존재 */
  dormantMatches?: number;
}

/** kg_navigate 응답 */
export interface KgNavigateResult {
  /** 현재 노드 */
  node: KnowledgeNode;
  /** 인바운드 링크 */
  inbound: KnowledgeNode[];
  /** 아웃바운드 링크 */
  outbound: KnowledgeNode[];
  /** 부모 노드 */
  parent?: KnowledgeNode;
  /** 자식 노드 목록 */
  children: KnowledgeNode[];
  /** 형제 노드 목록 — 동일 디렉토리 멤버십에서 파생 (경로 정렬, 기본 MAX_NAVIGATE_SIBLINGS 상한 — include_all_siblings 로 해제) */
  siblings: KnowledgeNode[];
  /** 상한 적용 전 형제 총수 — siblings.length 보다 크면 목록이 절단된 것 */
  siblingTotalCount?: number;
  /** MAX_NAVIGATE_NEIGHBORS 절단이 일어난 이웃 목록의 원총수 — 절단된 키만 실린다 */
  neighborTotals?: Partial<
    Record<
      'inbound' | 'outbound' | 'children' | 'crossLayer' | 'domain',
      number
    >
  >;
  /** CROSS_LAYER 연결 노드 (허브 경유) */
  crossLayer?: KnowledgeNode[];
  /** DOMAIN 연결 노드 (동일 domain 태그) */
  domain?: KnowledgeNode[];
}

/** kg_context 선택 문서 참조 (include_content: false 모드) */
export interface KgContextDocumentRef {
  /** 문서 경로 (vault 상대) */
  path: string;
  /** 문서 제목 */
  title: string;
  /** 활성화 점수 */
  score: number;
  /** 클러스터 키 — 이 항목이 클러스터 소속일 때. kg_search { cluster } 로 전 멤버를 연다 */
  clusterKey?: string;
  /** 이 응답에서 대표 뒤로 접힌 문서 수 (1건 이상 접혔을 때만) */
  collapsedCount?: number;
}

/** kg_context 응답 */
export interface KgContextResult {
  /** 컨텍스트 블록 (마크다운) — content 모드에서만 */
  context?: string;
  /** 선택 문서 목록 — include_content: false 모드에서만 */
  documents?: KgContextDocumentRef[];
  /** 포함된 문서 수 */
  documentCount: number;
  /** 사용된 토큰 추정치 (include_full 스니펫 포함) — content 모드에서만 */
  estimatedTokens?: number;
  /** 토큰 예산 초과로 제거된 문서 수 — content 모드에서만 */
  truncatedCount?: number;
  /** query 파생 단어의 해석 메타데이터 — 두 모드 모두 항상. 2-gram phrase 파생은 제외된다. */
  seedResolution: SeedResolution;
  /** 잠들어서 뺀 인사이트 수 (접기·절단 전). 뺀 것이 있을 때만 두 모드 모두에 존재 */
  dormantMatches?: number;
}

/** kg_status 응답 */
export interface KgStatusResult {
  /** 총 노드 수 */
  nodeCount: number;
  /** 총 엣지 수 */
  edgeCount: number;
  /** 인덱스 마지막 빌드 시간 */
  lastBuiltAt?: string;
  /** Stale 노드 수 */
  staleNodeCount: number;
  /** 인덱스 신선도 (%) */
  freshnessPercent: number;
  /** 전체 재빌드 권장 여부 */
  rebuildRecommended: boolean;
  /** vault 경로 */
  vaultPath: string;
  /** 서브레이어별 노드 분포 */
  subLayerDistribution?: Record<string, number>;
  /**
   * LINK(위키링크) 서브그래프 완전 고립 노드 수 — inbound·outbound LINK 모두 없음.
   * total-degree orphan(폴더-형제 엣지 포함)이 마스킹하는 의미적 고립을 드러낸다.
   */
  linkOrphanCount?: number;
  /** inbound LINK 가 없는 노드 수 (어디서도 참조되지 않음). */
  linkInboundOrphanCount?: number;
  /** outbound LINK 가 없는 노드 수 (어떤 문서도 가리키지 않음). */
  linkOutboundOrphanCount?: number;
  /**
   * LINK 고립 노드의 Layer별 분포 (키: '1'~'5').
   * L1 고립(정체성 핵심의 그래프 단절)과 L3/L4 raw 클리핑 고립(정상 상태)을
   * 구분하는 provenance 신호 — 합은 linkOrphanCount.
   */
  linkOrphanByLayer?: Record<string, number>;
  /** LINK 고립 노드 중 아카이브 스텁(frontmatter archived: true) 수 — 링크 부재가 기대 상태인 부분집합. */
  linkOrphanArchivedCount?: number;
  /** LINK 고립 노드 경로 목록 (정렬, MAX_LINK_ORPHAN_PATHS 상한) — include_orphan_paths=true 일 때만. */
  linkOrphanPaths?: string[];
}

/** kg_suggest_links 입력 */
export interface KgSuggestLinksInput {
  /** 대상 문서 경로 (vault 상대 경로). 기존 문서일 때 사용 */
  path?: string;
  /** 새 문서의 태그 (아직 생성되지 않은 문서의 연결 추천 시) */
  tags?: string[];
  /** 새 문서의 내용 일부 (키워드 추출용) */
  content_hint?: string;
  /** 최대 추천 수 (기본 5) */
  max_suggestions?: number;
  /** 최소 유사도 임계값 (기본 0.2) */
  min_score?: number;
}

/** 연결 추천 항목 */
export interface LinkSuggestion {
  /** 추천 대상 문서 경로 */
  target_path: string;
  /** 추천 대상 문서 제목 */
  target_title: string;
  /** 추천 대상 문서 Layer */
  target_layer: number;
  /** 추천 대상 문서 태그 */
  target_tags: string[];
  /** 종합 유사도 점수 (0.0 ~ 1.0) */
  score: number;
  /** 연결 근거 (LLM이 판단할 수 있도록) */
  reason: string;
  /** 점수 구성: 태그 유사도 기여분 */
  tag_score: number;
  /** 점수 구성: SA 보강 점수 */
  sa_score: number;
}

/** kg_suggest_links 출력 */
export interface KgSuggestLinksResult {
  /** 추천 목록 (점수 내림차순) */
  suggestions: LinkSuggestion[];
  /** 탐색된 총 후보 수 */
  candidates_explored: number;
  /** 소요 시간 (ms) */
  duration_ms: number;
  /** 입력 태그 해석 메타데이터 — `tags` 제공 시에만. resolved 값은 태그 보유 문서 수. */
  seedResolution?: SeedResolution;
}

/** kg_timeline 입력 */
export interface KgTimelineInput {
  /** 최대 반환 수 (기본 20) */
  limit?: number;
  /** updated 시간창 하한 (YYYY-MM-DD, inclusive; 단독 = updated_after) */
  since?: string;
  /** updated 시간창 상한 (YYYY-MM-DD, inclusive) */
  until?: string;
  /** Layer 필터 */
  layer_filter?: Layer[];
  /** 서브레이어 필터 */
  sub_layer?: SubLayer;
}

/** kg_timeline 결과 항목 */
export interface KgTimelineItem {
  path: string;
  title: string;
  updated: string;
  created: string;
  layer: Layer;
  gist?: string;
}

/** kg_timeline 출력 */
export interface KgTimelineResult {
  /** updated 내림차순 정렬된 결과 (limit 적용) */
  results: KgTimelineItem[];
  /** 시간창/필터 적용 후 매칭된 총 문서 수 (limit 적용 전) */
  totalMatched: number;
}
