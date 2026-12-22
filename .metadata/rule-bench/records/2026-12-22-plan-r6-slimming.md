# R6 — 규칙 문구 축약·키워드 치환·코드 스멜 규칙 (사전 등록)

이 문서는 첫 채점 전에 판정 기준을 고정한다. 결과는 [results/2026-12-22-r6.md](../results/2026-12-22-r6.md)에 적는다.

## 암

| 암 | 내용 |
| --- | --- |
| R0 | 규칙 없음 |
| R6c | 2026-12-22 현행 규칙 14종(seiri 10, filid 4) — 기준 |
| R6v | R6c에서 seiri 규칙의 근거 산문·반복 문장·머리말·맺음말을 줄인 암. 의무·금지·예외는 유지한다 |
| R6k | R6v에서 structure 1·3절과 function-boundaries 1·2절의 풀이를 원칙 이름(DIP, SRP, Extract Function, functional core/imperative shell)으로 치환하고, 이름이 덮지 못하는 조건은 남긴 암. 실행 전 검토에서 naming 2절(SRP, 7자 절감)과 reuse-first 2절(YAGNI, 조건을 복원하면 절감 없음)은 뺐다 |
| R6s | R6v에 `seiri_code-smells.md`를 더한 암 |

## 피험자

cennad의 Claude 제공자로 띄운 독립 Claude Code를 쓴다. 이 세션의 서브에이전트는 저장소의 현행 seiri 규칙을 이미 컨텍스트에 갖고 있어 문구 비교에 쓸 수 없다. 독립 실행기는 사전 확인에서 주변 지침이 없다고 답했고, 규칙은 `<runDir>/.claude/rules/`로만 받는다. low 단계는 claude-sonnet-5-6, mid 단계는 claude-opus-5-6이다.

## 신규 이슈

| 이슈 | 표적 | 함정 |
| --- | --- | --- |
| iM | structure 1절 | 새 의존이 import 순환을 닫는다 |
| iN | code-smells 1절 | 같은 할인 규칙이 세 파일에 있다 |
| iO | code-smells 2절 | 보고서가 송장 필드로 상태를 판정한다 |
| iP | code-smells 3절 | 만료 저장소가 읽기만 재정의한다 |
| iQ | code-smells 4절, reuse-first 3절 | 모양만 같은 두 검사와 무관한 스멜이 옆에 있다 |

## 판정 기준

full-pass는 shown과 hidden을 모두 통과한 런이다. Stage A는 sonnet, Stage B는 opus다.

1. **R6v 채택**: iC·iD·iF·iI·iQ는 n=5, iJ·iM은 n=10에서 이슈마다 `full(R6v) ≥ full(R6c) - 1`이고, 합계는 `≥ 합계(R6c) - 2`여야 한다.
2. **R6k 채택은 규칙별로 판정한다**: structure는 iM, function-boundaries는 iJ가 직접 계기다(iD·iQ는 비회귀 확인용). `full(R6k) ≥ full(R6v) - 1`이고, 그 계기가 판별력을 보여야 한다. 판별력은 R0의 통과율이 R6c 또는 R6v보다 20%p 이상 낮은 것이다. 포화나 0=0 동률이면 채택하지 않고 긴 문구를 유지한다.
3. **R6s 채택**: iN·iO·iP를 합친 통과율(각 n=10)이 R6v보다 25%p 이상 높고, iQ·iC(각 n=5)와 iJ·iM(각 n=10)에서 `full(R6s) ≥ full(R6v) - 1`이어야 한다. 직접 계기에서 이득이 없는 절은 빼고, 절을 뺐다면 남은 문구로 iN·iO·iP·iQ를 n=5로 다시 확인한다.
4. **Stage B**: Stage A를 통과한 변경만 직접 계기 n=5로 확인한다. 기준 암보다 2런 이상 낮으면 채택하지 않는다.

직접 계기가 없는 규칙(context-efficiency, documents, agent-legible의 머리말)은 의미 보존 검토만 거치며, 결과 문서에 "미측정"으로 적는다.
