---
created: 2026-02-28
updated: 2026-04-16
tags: [memory, lifecycle, transition, internalization, session-recap]
layer: design-area-3
---

# 기억 라이프사이클 + 전이 조건

## 목적

단기·중기·장기 기억의 정의와, 각 Layer 간 전이를 언제·어떻게 실행하는지를 명시한다.

관련 문서: [5-Layer 지식 모델](./02-knowledge-layers.md) | [Frontmatter 스키마](./05-frontmatter-schema.md) | [크래시 복구](./15-crash-recovery.md)

---

## 1. 기억 유형 정의

| 유형      | Layer        | 지속 범위 | 특성                                                        |
| --------- | ------------ | --------- | ----------------------------------------------------------- |
| 단기 기억 | Layer 4      | 세션 내   | 작업 컨텍스트. 세션 종료 시 아카이브 또는 삭제              |
| 중기 기억 | Layer 3A/B/C | 세션 간   | 외부 지식 임시 보관. `confidence`로 추적. 서브레이어별 관리 |
| 장기 기억 | Layer 1-2    | 영구      | 내재화 완료. 의도적 삭제 외 유지                            |

---

## 2. 전이 조건 테이블

| 전이                | 조건                                         | 트리거                 | Level 0-1   | Level 2-3    |
| ------------------- | -------------------------------------------- | ---------------------- | ----------- | ------------ |
| L4→L3A/B/C          | 세션 종료 + 보존 결정 + 대상 서브레이어 선택 | SessionEnd             | 명시적 승인 | 제안 후 확인 |
| L3A→L2              | confidence ≥ 0.7 AND accessed_count ≥ 5      | SessionStart 지연 전이 | 명시적 승인 | 자동 전이    |
| L3B→L2              | confidence ≥ 0.7 AND accessed_count ≥ 5      | SessionStart 지연 전이 | 명시적 승인 | 자동 전이    |
| L3C→L2              | confidence ≥ 0.7 AND accessed_count ≥ 5      | SessionStart 지연 전이 | 명시적 승인 | 자동 전이    |
| L3A/B/C→삭제        | expires 경과 AND accessed_count = 0          | SessionStart 정리      | 명시적 승인 | 제안 후 확인 |
| L4→삭제             | 30일 경과 AND 미참조                         | SessionStart 정리      | 자동        | 자동         |
| L5→L3A/B/C   | 사용자 분류 또는 시스템 분류 제안            | organize 스킬          | 명시적 승인 | 제안 후 확인 |
| L5→L2        | 직접 내재화 (이미 처리된 지식)               | organize 스킬          | 명시적 승인 | 자동 전이    |
| L5→삭제      | 30일 경과 AND 미참조                         | SessionStart           | 명시적 승인 | 제안 후 확인 |
| L1~L4 노드 → 허브 승격 | 노드가 교차 레이어 커넥터로 지정        | organize 스킬          | 명시적 승인 | 자동         |

---

## 3. SessionStart Hook 지연 전이

```
1. .maencof-meta/transition-queue.json 읽기
2. Layer 3 스캔 → confidence/accessed_count/expires 조건 평가
3. Layer 4 스캔 → 30일 초과 + 미참조 문서 탐지
4. 전이 후보 목록 생성
5a. [Level 0-1] 사용자에게 제시, 승인 후 실행
5b. [Level 2-3] L3→L2 자동, 파괴적 삭제만 확인
6. fallback: /maencof:organize 수동 스킬 안내
```

Hook 타임아웃 내 불가 시: 목록 생성만 수행, 실행은 연기.

---

## 4. 습득 프로세스 — Layer 3A/B/C → Layer 2

```
confidence ≥ 0.7 AND accessed_count ≥ 5
  → 대상 Layer 2 디렉토리 결정 (태그 기반)
  → 파일 이동: 03_External/{relational|structural|topical}/ → 02_Derived/{category}/
  → Frontmatter 갱신: layer 3→2, sub_layer 필드 제거
  → backlink-index.json 재구축
```

롤백: WAL 기반 복구 ([크래시 복구](./15-crash-recovery.md) 참조).

---

## 5. Session Recap — 비전이 경로

Stop 훅의 `sessionRecap` concern이 세션에서 자동 캡처된 pending insight를 집계해 세션당
1회 `[maencof] Session Recap`을 `hookSpecificOutput.additionalContext`로 주입한다. 발화
지점이 Stop인 이유: SessionEnd에는 표시가 보장되는 출력 채널이 없다. cacheManager의 recap
마커가 세션당 1회를 보장하며, 캡처가 없거나 changelog gate가 차단 중이면 침묵한다.

| 요소                             | 원천                          | 설명                 |
| -------------------------------- | ----------------------------- | -------------------- |
| 합의 전제 (Agreed premises)      | L5(Context)로 캡처된 인사이트 | 세션에서 합의된 전제 |
| 잠정 원칙 (Tentative principles) | L2(Derived)로 캡처된 인사이트 | 장기 보존 후보 원칙  |

이 recap 자체는 **전이(Layer 간 이동)가 아니며, 지식 트리에 자동 영속화되지 않는다**. 이유:

- 캡처는 세션 중 `.maencof-meta/pending-insights/`에 임시 적재됨
- recap 말미의 안내(`/maencof:remember`)대로 사용자가 명시적으로 영속화를 선언해야 Layer 이동이 발생함

### 명시 영속화 경로

| 요소                | 영속화 경로                           | 결과 Layer |
| ------------------- | ------------------------------------- | ---------- |
| principle           | `capture_insight(category=principle)` | L2-Derived |
| refuted_premise     | (기본 폐기)                           | —          |
| ephemeral_candidate | (기본 폐기)                           | —          |

`refuted_premise`와 `ephemeral_candidate`는 `InsightCategoryFilter` 기본 정책에서 거부된다.
사용자가 `/maencof:insight --category refuted --accept`로 필터를 연 경우에만 Layer 5에 기록된다.

### 제어 스위치

- `.maencof-meta/dialogue-config.json::session_recap.enabled=false` → recap 메시지 미노출
- `env: MAENCOF_DISABLE_DIALOGUE`는 **meta-skill 주입에만** 영향하며 recap에는 영향 없음 (독립 축)

### 관련 구분

- `reflect` 스킬은 **볼트 관점 저지먼트 리포터**이며 session recap과 **직교**.
  reflect는 볼트 전체를 대상으로 판정 리포트를 생성하고, session recap은 현재 세션 내 pending 상태를 요약한다.

---

## 6. 인사이트 수명 — 기여하지 못한 L2의 퇴장

자동 캡처한 L2 인사이트는 결정에 기여하지 못하면 검색에서 물러난다. 레이어를 옮기지 않으므로 전이가 아니다.
조회 수로 재지 않는 이유는 지나치게 일반적인 인사이트가 어디에나 들어맞아 가장 많이 조회되기 때문이다.
규칙과 기록 형식의 정본은 `plugins/maencof/src/core/insightLifecycle/DETAIL.md`이다.

| 단계   | 설정              | 하는 일                                                     | 다음으로 가는 조건                                                                     |
| ------ | ----------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 0 관찰 | `mode: "shadow"` | 인용을 모으고 잠들 후보만 계산한다                          | 기여한 인용 100건, 버린 선택지 표본 20건 중 16건 이상이 실제로 있던 선택지             |
| 1 망각 | `mode: "active"` | 잠든 인사이트를 `kg_search`와 `kg_context` 결과에서 뺀다 | 잠든 것 중 다시 깨어난 비율이 10% 이하                                                 |
| 2 증류 | 구현하지 않음     | `organize --insights`의 묶음을 잠정 인사이트로 만든다     | 잠정 인사이트만으로 원본의 결론이 되살아난다. 되살아나지 않는 것은 예외로 남는다       |

- 인용이 모이지 않으면 0단계에서 멈추고 인용 방법부터 바꾼다. 시계가 멈출 뿐 잃는 기억은 없다.
- 표본이 기준에 못 미치면 버린 선택지를 지어낸다는 뜻이므로 1단계로 가지 않는다.
- 단계 전환은 사용자가 `insight --lifecycle`로 정한다. 현황은 두 조건의 측정값을 보여 주기만 한다.

관련: [16 §5 대화 규율 통합 뷰](./16-plugin-architecture.md) | [17 §3 capture_insight](./17-mcp-tools.md) | [18 §7 비호출 Meta-skill](./18-skills.md)
