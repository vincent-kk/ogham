---
created: 2026-02-28
updated: 2026-08-19
tags:
  [
    mcp,
    tools,
    crud,
    search,
    knowledge-graph,
    insight,
    claudemd,
    personal-context,
  ]
layer: design-area-4
---

# MCP 도구 명세 — CRUD 5개 + 검색 6개 + 캡처와 인사이트 수명 4개 + CLAUDE.md 3개 + 동반자 1개 + 운영 3개 (총 22개)

> 이 표의 합계와 실제 등록 수(24)가 어긋나면 정본은 `src/mcp/server/registrations/DETAIL.md` 의 등록 표다 — 이 문서는 카테고리 설명이고, 등록부가 서버의 실제 도구 표면이다.

## 개요

maencof의 MCP 도구는 지식 트리 CRUD, 그래프 검색, 인사이트 캡처, CLAUDE.md 섹션 관리,
동반자 페르소나, 세션 캐시 운영을 통합한다. 모든 도구는 단일 요청-응답 사이클 내에서 완결된다.

관련 문서: [플러그인 아키텍처](./16-plugin-architecture.md) | [코어 모듈](./08-core-modules.md) | [스킬 명세](./18-skills.md)

---

## 1. 지식 트리 CRUD 도구 (5)

| 도구     | 설명                           | 주요 파라미터                            |
| -------- | ------------------------------ | ---------------------------------------- |
| `create` | 새 기억 문서 생성              | layer, tags, content, title, cluster_key |
| `read`   | 문서 읽기 + 관련 컨텍스트      | path, depth (SA 홉)                      |
| `update` | 기존 문서 수정                 | path, content, frontmatter.cluster_key   |
| `delete` | 문서 삭제 (backlink 경고 포함) | path, force                              |
| `move`   | Layer 간 문서 이동 (전이)      | path, target_layer                       |

`cluster_key`는 증분 문서(메일·Jira·일정 스레드)의 스레드 선언이다 — 같은 키의 문서들은
kg_search/kg_context에서 대표 1건으로 접힌다. 제거는 `frontmatter.unset: ['cluster_key']`.

### CRUD 공통 사후 처리

- `backlink-index.json` 자동 갱신
- Frontmatter `updated` 자동 갱신
- `.maencof/stale-nodes.json`에 무효화 노드 추가

---

## 2. 지식 그래프 검색 도구 (6)

| 도구               | 설명                                                          | Phase |
| ------------------ | ------------------------------------------------------------- | ----- |
| `kg_build`         | 전체/증분 인덱스 구축                                         | 1     |
| `kg_search`        | 시드 + SA 기반 관련 문서 검색                                 | 1     |
| `kg_navigate`      | 특정 노드의 이웃 (인/아웃 링크, 부모/자식) 조회               | 1     |
| `kg_context`       | 토큰 최적화 컨텍스트 블록 반환                                | 1     |
| `kg_status`        | 인덱스 상태, 노드/엣지 수, 빌드 시간                          | 1     |
| `kg_suggest_links` | 기존 문서 간 잠재 링크 후보 제안 (`knowledge-connector` 소비) | 1     |

### kg_search 파라미터

| 파라미터     | 타입     | 기본값 | 설명                                                                                                                                          |
| ------------ | -------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| seed         | string[] | —      | 시드 노드 (경로 또는 키워드). `cluster`와 상호 배타 — 둘 중 하나 필수                                                                         |
| cluster      | string   | —      | 접힌 클러스터 열기 — SA 없이 해당 `cluster_key` 전 멤버를 updated 내림차순 반환 (score/hops 0, 다른 필터 미적용, 상한 200 + `truncated` 표기) |
| max_results  | number   | 10     | 최대 반환 수 (seed 모드 전용)                                                                                                                 |
| decay        | number   | 0.7    | 감쇠 인자                                                                                                                                     |
| threshold    | number   | 0.1    | 발화 임계값                                                                                                                                   |
| max_hops     | number   | 5      | 최대 홉 수                                                                                                                                    |
| layer_filter | number[] | —      | Layer 필터 (1–5)                                                                                                                              |
| sub_layer    | enum     | —      | 서브레이어 필터 (L3 전용) — SA 후·collapse 전 pre-filter                                                                                      |
| include_dormant | boolean | false | 잠든 인사이트도 결과에 넣는다 (두 모드 공통). 뺀 건수는 응답의 `dormantMatches` |

응답 collapse: 같은 `cluster_key`의 결과는 대표 1건으로 접히고 항목에 `clusterKey`와
접힌 건수 `collapsedCount`가 표기된다(대표 = 클러스터 내 `updated` 최신). cluster 모드
응답은 `cluster`/`clusterSize`/`truncated`를 싣는다. kg_context 결과(documents·조립
markdown)에도 같은 표기가 전파된다.

### kg_context 파라미터

| 파라미터     | 타입     | 기본값   | 설명                                    |
| ------------ | -------- | -------- | --------------------------------------- |
| query        | string   | —        | 검색 쿼리                               |
| token_budget | number   | 2000     | 토큰 예산                               |
| include_full | boolean  | false    | 상위 N개 전문 포함                      |
| layer_filter | number[] | —        | Layer 필터 (1–5)                        |
| sub_layer    | enum     | —        | 서브레이어 필터 (kg_search와 동일)      |
| scope        | enum     | balanced | 탐색 폭 프리셋 (focused/balanced/broad) |
| include_dormant | boolean | false | 잠든 인사이트도 후보에 넣는다 (kg_search와 동일) |

모든 선별(`layer_filter`/`sub_layer`/`scope`)은 토큰 예산 조립 **전에** 적용되어 제외
레이어가 예산을 소비하지 않는다. `scope`는 SA 내부 파라미터(threshold/maxHops) 프리셋 —
`focused`(0.1/3) · `balanced`(0.05/5, 기본값이자 scope 도입 이전과 동일) · `broad`(0.02/7).
역할 분담: `kg_search`는 참조 랭킹 반환(본문 없음), `kg_context`는 다문서 콘텐츠 조립.

### Phase 2+ 예약 (현재 미구현)

커뮤니티 탐지(`kg_community`), 벡터 임베딩 기반 유사도 등은 Phase 2+에서 도입 가능.
로드맵: [25-design-decisions.md](./25-design-decisions.md).

---

## 3. 캡처와 인사이트 수명 도구 (4)

| 도구                       | 설명                                                               | 소비자                                             |
| -------------------------- | ------------------------------------------------------------------ | -------------------------------------------------- |
| `capture_insight`          | InsightCategoryFilter 기반 인사이트 캡처                           | 대화 규율(Socratic Elenchus, think, insight skill) |
| `capture_personal_context` | 사용자 상태/최근 동향 upsert·해소 ([27](./27-personal-context.md)) | 컴페니언(대화 중 조용히), `personal-status` 스킬   |
| `cite_insight` | 인사이트가 결정에 기여했는지 기록 | 결정에 인사이트를 쓴 에이전트, `recall` 스킬 |
| `insight_lifecycle` | 인사이트 수명 현황과 보호·복귀·물림 | `insight` 스킬 |

### 인사이트 수명 도구

수명 규칙과 기록 형식의 정본은 `plugins/maencof/src/core/insightLifecycle/DETAIL.md`이고, 도입 단계는 [13 §6](./13-memory-lifecycle.md)에 있다.

| 도구                | 파라미터                                             | 역할                                                             |
| ------------------- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| `cite_insight`      | path, decision, discarded[]                          | 결정에 쓴 인사이트와 그 때문에 버린 선택지를 기록                |
| `insight_lifecycle` | action (`status`/`keep`/`restore`/`reject`), path    | 수명 현황 조회, 사용자가 정한 보호·복귀·물림 기록                |

### capture_insight 파라미터

| 파라미터 | 타입     | 기본값      | 설명                                                    |
| -------- | -------- | ----------- | ------------------------------------------------------- |
| title    | string   | —           | 인사이트 제목                                           |
| content  | string   | —           | 본문 (Markdown)                                         |
| layer    | 2 \| 5   | —           | 대상 Layer (2=Derived 내재화, 5=Context 임시)           |
| tags     | string[] | —           | 주제 태그 (최소 1개, `auto-insight` 태그 자동 추가)     |
| context  | string   | —           | 캡처를 유발한 대화 맥락 (선택)                          |
| category | enum     | `principle` | `principle` / `refuted_premise` / `ephemeral_candidate` |

### category 의미

- `principle`: 원리/장기 보존 전제. 기본 `accept`. Socratic 또는 think에서 확정된 결론.
- `refuted_premise`: Socratic Phase 2.5.b에서 기각된 전제. 기본 `reject`.
- `ephemeral_candidate`: ToT 중간에서 버려진 후보. 기본 `reject`.

### capture_personal_context 파라미터

`.maencof-meta/personal-context.json`만 다루며 KG 캐시와 무관하다(companion_edit처럼 read wrapper 등록).
응답은 `{ success, id, merged, message }` 최소형 — 캡처 배너·통지 없음. 상세 계약은 [27 §5.1](./27-personal-context.md).

| 파라미터  | 타입   | 기본값    | 설명                                                      |
| --------- | ------ | --------- | --------------------------------------------------------- |
| target    | enum   | —         | `state`(일시 상태) / `topic`(최근 동향)                   |
| action    | enum   | `capture` | `capture`(upsert — slug 일치 시 재강화/touch) / `resolve` |
| label     | string | —         | 항목 라벨 (≤ 40자; 정규화 슬러그가 dedup 키)              |
| kind      | string | —         | 자유 어휘 (소문자 kebab ≤ 24자, capture 시 필수; [27 §3]) |
| intensity | enum   | —         | `low`/`medium`/`high` (state capture 시 필수)             |
| note      | string | —         | 짧은 묘사 (state ≤ 80자 / topic ≤ 100자, 선택)            |
| evidence  | string | —         | 근거 — 날짜+대화 단서 (≤ 100자, state capture 시 필수)    |
| ttlDays   | number | 14        | state 유효기간 1–60일 (서버가 expiresAt 계산)             |
| due       | string | —         | YYYY-MM-DD (topic 전용, 약속/계획 기한)                   |

---

## 4. CLAUDE.md 관리 도구 (3)

사용자 프로젝트 `CLAUDE.md` 섹션을 섹션 마커 기반으로 비파괴 관리.

| 도구              | 설명                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `claudemd_merge`  | 섹션 마커(`<!-- maencof:begin -->` ~ `<!-- maencof:end -->`) 사이 내용을 덮어쓰기 하되 다른 섹션은 보존 |
| `claudemd_read`   | 섹션 단위 조회                                                                                          |
| `claudemd_remove` | 섹션 전체 제거                                                                                          |

`configurator` 에이전트 및 `instruct` / `lifecycle` 스킬이 호출한다. 파일 I/O는 모두 MCP 도구 경유.

---

## 5. 운영 도구 (3)

| 도구                   | 설명                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `activity_read`        | 활동 로그 조회 (`.maencof-meta/activity/events/` 날짜별 NDJSON)      |
| `work_history`         | 작업 이력 조회 (기간 요약 / 토픽·레이어 작업일자)                    |
| `context_cache_manage` | `.maencof-meta/` 하위 세션·컨텍스트 캐시 수명 관리 (만료 삭제, 목록) |

---

## 6. 동반자 페르소나 도구 (1)

| 도구             | 설명                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `companion_edit` | `.maencof-meta/companion-identity.json`(동반자 페르소나 정본)의 유일한 편집 채널 — commit 없이 diff 미리보기, `commit:true`로 기록 |

2단계 설계: commit 없는 호출은 diff와 검증 결과만 반환하고 파일을 바꾸지 않으며,
`commit:true`는 백업 후 기록한다. 스키마 위반, 턴당 주입 예산(`TURN_IDENTITY_CHAR_BUDGET`) 초과, brief가
detail보다 짧지 않은 변경은 거부된다. 파일 직접 편집은 금지 — 반드시 이 도구를 경유한다.

---

## 7. 접근 제어

모든 MCP 도구는 Progressive Autonomy Level([22-autonomy-levels.md](./22-autonomy-levels.md))과
에이전트 접근 매트릭스([19-agents.md](./19-agents.md))를 준수한다.

### InsightCategoryFilter 정책

`capture_insight`의 기본 수용/거부는 `.maencof-meta/dialogue-config.json::insight.category_filter`가
결정한다.

기본값:

- `principle: true` (accept)
- `refuted_premise: false` (reject)
- `ephemeral_candidate: false` (reject)

요청된 카테고리가 `false`로 설정된 경우 도구는 `success: false` 메시지로 거부하며, 사용자는
`/maencof:insight --category <principle|refuted|ephemeral> --accept`로 필터를 열 수 있다.

`insight-injector` NotificationOutput 훅은 동일 정책의 활성 카테고리 목록을 XML 태그에 노출한다:

```xml
<auto-insight status="active" sensitivity="medium" captured="3/10" allowed-categories="principle" />
```

Socratic Elenchus Phase 2.5.b에서 기각된 전제는 `category=refuted_premise`로 캡처 시도되며,
기본 정책에서는 거부된다. 사용자가 명시적으로 필터를 열었을 때만 Layer 5에 보존된다.
상세: [18-skills.md §refine](./18-skills.md) | [13-memory-lifecycle.md §5](./13-memory-lifecycle.md).
