# restructure — Filid 1.0 Contract

## Requirements

- 필수 산출물 역할은 INTENT 문서와 진입점뿐이다. `detail-document` 역할을 담은 저장 계획은 `plan-artifact-invalid`로 거절하고 계획을 다시 만들게 한다. 계획은 스냅샷에 결속된 일회성 산출물이므로 호환 변환을 제공하지 않는다.

- `plan`, `precondition`, `postcondition` action만 허용한다.
- plan은 같은 snapshot에서 placement evidence를 계산하고 크기와 무관하게 ephemeral artifact로 저장한다.
- validation은 absolute `planPath`의 common payload 또는 bare plan을 read-only로 검사한다.
- project source와 plan artifact를 수정하지 않는다.
- plan은 호출 시점 config의 활성 규칙을, postcondition은 그 규칙과 depth 한계를 core에 넘긴다. core가 새 fractal 루트 파일을 같은 규칙으로 예측하고 검증하게 하기 위해서다.
- 세 action의 summary는 status와 결과로 고른 다음 단계 `nextAction`을 싣는다: 실행 절차, `decisions`·진단·finding의 `nextAction`을 따를 것, 또는 완료 보고. graph가 `unsupported`인 plan은 진단보다 먼저 status `unsupported`로 정한다. plan과 precondition이 `indeterminate`가 되는 경우는 넷이다. 이 규칙은 plan과 precondition만 쓴다.
  - (가) 계획에 관련된 `unknownFiles`가 있다.
  - (나) `dependencies`나 `boundaries`에 영향을 선언했거나 `affects`가 없는 진단이 계획에 관련된다. 경로가 없거나 프로젝트 루트를 가리키면 프로젝트 전체의 공백이므로 언제나 관련이다. 경로가 있으면 계획의 경로일 때만 관련이다: 각 요청(`moves`, `alreadyPlaced`, `unresolved`)의 source·target 안, `consumerPaths`의 파일, `affectedImports`·`preservedImports`의 `consumerPath`. 무관한 `unknownFiles`(`unknownFiles.other`)에 귀속된 진단은 관련이 아니다. 귀속은 진단의 경로가 그 파일이고 코드가 그 파일의 원인일 때다.
  - (다) `unowned-local-dependency`가 이동 unit에 닿는다. 이 진단은 `affects: []`지만 코드로 판정한다. 참조하는 파일이 `moves`의 source 안에 있거나, 그 참조의 해석 대상이 `moves`의 source 안에 있을 때다. 대상은 snapshot `normalizedFacts`에서 그 파일과 specifier로 찾고, 찾지 못하면 관련으로 본다. 이유: 소유자 없는 끝을 가진 참조는 그래프에 간선이 없어 `consumerPaths`와 `affectedImports`가 그 import를 싣지 못한다. 막지 않으면 이동 뒤 깨지는 import가 계획에 없다. 알려진 한계: 진단의 `specifier`는 `rawSpecifier`이고 `normalizedFacts`의 `reference`는 `sourceText ?? rawSpecifier`이므로, escape가 든 specifier는 대상을 찾지 못해 안전한 쪽의 거짓 `indeterminate`가 된다.
  - (라) `resolution-aliases-undeclared`가 있다. 이 진단은 `affects: []`지만 코드로 판정하며 언제나 관련이다. 이유: 치환으로 쓴 import는 그래프에 간선이 없어 `consumerPaths`와 `affectedImports`가 그 import를 싣지 못하고, 어떤 파일이 그 import의 대상인지 서버가 알 수 없다. postcondition은 이 규칙으로 좁아지지도 넓어지지도 않는다.
  - 판정 술어는 `isDiagnosticRelevantToPlan`이고, 순서는 (라), (다), 축 미선언, `unknownFiles.other` 귀속, 경로 없음 또는 루트, 계획 경로 순이다. `affects: []`인 진단(예: 버려도 분석이 더 엄격해지기만 하는 config 항목의 `config-warning`)은 status를 바꾸지 않는다.
- **postcondition은 더 조인다(스펙 §5).** "새 순환 없음"과 "새 경계 위반 없음"은 부재를 요구하는 결론이므로 **프로젝트 범위에 `unknownFiles`가 하나도 없을 때만** 단정한다. 관련성 거름망은 여전히 "어떤 unknown이 이 계획을 막는가"를 가르는 데 쓰지만(`relevant`/`other` 구분은 그대로 응답에 실린다), 부재의 단정에는 쓰지 않는다 — 이름을 담지 않는 alias·star import가 거름망을 빠져나가므로 무관 판정은 증명이 아니다. unknown이 하나라도 있으면 status는 `indeterminate`이고 다음 행동은 **그 파일들의 사실 제출**이다. 막아도 에이전트가 사실을 제출해 스스로 풀 수 있으므로, 부재를 단정하지 않는 쪽이 값싸다.
- **확인된 위반은 증거 공백에 가려지지 않는다.** `result.valid`가 false면 status는 unknown 파일이 있어도 `violations`다. 사실을 더 제출해도 이미 확인된 위반은 사라지지 않으므로, 먼저 고칠 것을 먼저 말한다. 그때 `nextAction`은 위반의 다음 행동이 앞이고 unknown 문장이 뒤다. 위반이 없고 unknown만 있을 때(`indeterminate`)는 unknown 문장 자체가 다음 행동이다.
- **범위 밖 파일도 응답에 싣는다.** precondition·postcondition summary는 `filesOutsideFactsScope`(선언된 범위가 뺀 **소스** 파일 수)를 0일 때도 싣고, 0보다 크면 `nextAction` 끝에 그 파일들에는 참조 기반 규칙이 적용되지 않았다는 한 문장을 덧붙인다 — `unknownFiles`는 범위 **안**에서 사실이 없는 파일만 세므로, 이 문장이 없으면 범위 밖 파일 위의 부재 단정이 조용히 pass로 읽힌다. status는 바꾸지 않는다: 범위는 프로젝트가 선언한 것이고 도구가 그 선언을 뒤집지 않는다.
- plan summary는 `alreadyPlacedCount`와 `affectedImportCount`(모든 move의 `affectedImports` 합)를 싣는다.
- plan artifact schema는 4다. 계획이 `unknownFiles`와 postcondition 기준선(`baseline`)을 싣는다. 기준선이 없는 옛 artifact를 받으면 계획 전부터 있던 순환·위반이 모두 새 finding으로 보이므로, 버전으로 거절해 새 계획을 만들게 한다. 옛 버전 artifact는 마이그레이션하지 않는다. artifact는 ephemeral이어서 계획을 다시 만드는 것으로 충분하다.
- plan artifact는 호출자가 고칠 수 있는 입력이다. `projectRoot`가 절대 경로가 아니거나, `readPaths`·`probePaths`의 항목이 경로 문자열로 또는 symlink를 따라간 실제 위치로 `projectRoot` 밖이면 어떤 파일도 읽기 전에 `plan-artifact-invalid`로 거절한다. 실제 위치 판정은 core restructure의 `isPhysicallyWithin`을 쓴다. MCP 서버는 호출자의 sandbox 밖에서 돌아, 밖의 경로를 hash하면 finding 유무가 그 파일 내용의 오라클이 되기 때문이다. 오류는 어느 필드가 밖인지만 말하고 파일 내용은 싣지 않는다.
- plan artifact는 서버가 쓴 그대로일 때만 읽는다. `planPath`의 실제 위치가 restructure 도구의 artifact 저장소(`<plugin cache>/artifacts/restructure/`) 안이고, 파일 이름(확장자 제외)이 파일 내용의 sha256과 같아야 한다(`persistToolArtifact`가 그 digest로 이름을 짓는다). 어기면 `plan-artifact-invalid`이고, 다음 행동은 "plan을 다시 만들고 돌려받은 경로를 그대로 써라"다.
  - 이유: `baseline`·`affectedImports` 같은 값은 호출자가 준 artifact에서 오고 `readHash`에 묶이지 않는다. 실패한 postcondition을 통과시키려고 artifact를 "고치는" 행동(예: 새 순환을 `baseline.cycles`에 적기)이 막으려는 대상이다.
  - 위협 모델은 정직하지만 틀릴 수 있는 에이전트다. digest를 다시 계산해 저장소에 써 넣는 의도적 위조는 범위 밖이다.
  - 안쪽 방어(경로 봉쇄, schema 검사)는 그대로 둔다. `baseline`과 `unknownFiles`의 경로에도 `readPaths`·`probePaths`와 같은 봉쇄 규칙(`projectRoot` 안의 절대 경로)을 적용한다.
- plan artifact 읽기 실패는 `plan-path-not-absolute`, `plan-artifact-not-found`, `plan-artifact-invalid`(다른 schema version 포함) 코드의 `ToolDiagnosticError`다. 옛 schema의 artifact는 `plan-artifact-invalid`로 새 계획을 만들라는 다음 행동을 받는다.

## API Contracts

- plan은 항상 artifact를 남기며 precondition과 postcondition은 같은 plan schema를 읽는다.
- project tree 이동과 import rewrite는 외부 actor의 책임이며 handler가 실행하지 않는다.

## Acceptance Criteria

### AC-restructure-dispatch — action별 단일 위임

- plan은 planner를 한 번 호출하고 validation action은 대응 core validator를 한 번 호출한다.
- validation action은 missing, relative 또는 invalid artifact를 코드와 `nextAction`을 가진 trust-boundary error로 거부한다. schema 3 artifact도 `plan-artifact-invalid`다.

### AC-restructure-payload — payload 구성

- plan은 summary, data, diagnostics를 싣고 항상 artifact로 저장한다.
- validation은 mode, snapshot hash, finding count와 result를 싣는다.

### AC-restructure-next-action — summary 다음 단계

- plan ok, plan unresolved, postcondition ok, postcondition violations는 각자 다른 summary `nextAction`을 낸다.
- adapter가 없어 graph가 `unsupported`인 plan은 진단이 있어도 status `unsupported`다.

### AC-restructure-scopes — plan validation 범위

- precondition과 postcondition summary의 `scopes`는 입력 echo가 아니라 canonical 여섯 scope 전체다.
- plan validation input은 `scopes`를 받지 않는다.

## Last Updated

plan artifact 신뢰 조건과 schema version이나 status·nextAction 결정 규칙이 바뀔 때 갱신한다.
