# runtime — Contract

## Requirements

- 명시적 `step`·`start`·`resume`·`pause`·`finish` 요청을 검증한다. project_root와 kebab-case task는 필수이다. start/resume에는 change 또는 review intent가 필요하다. `step`은 아홉 `WorkflowStep` 중 하나인 `step` 값이 필요하고 intent는 선택이다: 생략하면 `parseWorkflowRequest`가 review-plan·request-review·receive-review → `review`, 나머지 → `change`로 유도하며 명시 intent가 우선한다.
- off/advisory는 참여 액션에서 disabled, 나머지는 accepted를 반환한다. 파일은 쓰지 않으며 accepted만으로 참여는 활성화되지 않는다. `dial`은 유효 다이얼 값과 무관하게 항상 동작한다.
- 참여 수명주기 동작의 실제 효과는 native Pre/Post 짝의 검증 뒤 훅이 적용한다. 모델이 actor/turn/call ID를 전달할 수 없다.
- `dial`(`dial_op`: get/set/clear, `intervention`)은 훅 짝 없이 gitignore된 런타임 밸브 파일(`RUNTIME_FILE`)을 즉시 조회·설정·해제한다. 밸브 설정은 비추적 상태가 커밋에 섞이지 않도록 설정 디렉터리의 ignore 파일을 생성하거나 seiri 소유 파일의 누락 항목을 보충할 수 있다. 사용자 소유 ignore 파일과 저장소 루트 ignore 파일은 바꾸지 않으며 참여 액션은 입력만 검증한다.
- 입력 스키마는 평면 zod shape이다: `action`은 `step`·`start`·`resume`·`pause`·`finish`·`dial`·`directives` 일곱 값의 enum, `project_root`는 필수, `task`·`step`·`intent`·`dial_op`·`intervention` 및 지침의 `directives_op`(`bind`·`on`·`off`·`status`·`remove`·`append`·`close`)·`set`·`scope`·`log`·`text`·`kind`·`origin`·`through`·`user_confirmed`는 선택 필드다. 액션별 필수 필드는 핸들러가 강제한다.

## API Contracts

- `handleRuntime`이 도구의 진입점이다: `action`으로 분기해 `dial`은 `applyDial`로, `directives`는 `applyDirectives`로, 참여 액션은 `handleWorkflow`로 보낸다.
- `handleWorkflow`는 참여 액션(`step`·`start`·`resume`·`pause`·`finish`)의 `WorkflowReply`를 반환한다: disabled는 status와 effective dial(off/advisory)의 reason만, accepted는 status와 validated request의 action/task/step?/intent에 `notice` 문자열을 더해 담는다. invalid 입력은 오류다.
- `notice`는 참여 액션의 accepted 응답마다 붙는 스킬 호출 안내다. MCP 서버는 호출 주체가 스킬 안에 있는지 알 수 없으므로 매번 같은 조건문을 돌려준다: `step` 요청은 `seiri:<step>` 스킬을 이름으로 지목하고, 나머지 액션은 현재 단계의 seiri 스킬을 가리킨다. 이번 턴에 그 스킬을 호출하지 않았다면 다른 도구 이전에 Skill 도구로 호출하라는 문장이다. 훅의 ACK 매칭(`workflowAccepted`)은 action/task/step/intent만 비교하므로 `notice`에 영향받지 않는다.
- 도구 설명문과 입력 스키마 설명은 최소로 유지한다: 참여 액션은 그 단계를 소유한 seiri 스킬을 호출한 뒤 그 스킬 안에서만 부른다는 진입 규칙, 필드별 필수 조건, `dial`과 `directives`의 역할만 적는다. 진입 스텝·전환·바인딩 규칙은 각 소유 스킬 본문과 `skills/execute/references/workflow-lifecycle.md`가 정본이며 설명문에 중복하지 않는다. 훅은 스킬 호출 여부와 무관하게 유효한 요청을 수락하므로, 상세 설명으로 스킬 호출 없는 runtime 진입의 지름길을 안내하지 않는다.
- `applyDial`는 `dial` 액션을 처리해 `{ action: 'dial', op, changed, dial, posture }`를 반환한다. `dial_op: set`은 유효한 `intervention`을 요구한다.
- `directives`의 `bind`는 유효하고 비어 있지 않은 묶음을 확인하고 연결을 수락한다. 실제 연결은 호출 세션을 식별하는 PostToolUse가 커밋하므로 ACK가 있어야 한다. 본문 바이트에 따른 렌더링 방식은 추정값이며, 실제 방식은 압축 시 기존 출력과 모든 묶음을 합쳐 정한다. 구조화된 묶음의 추정은 진입 문서의 크기만 본다. off/advisory의 bind와 status에는 낮은 다이얼을 알린다. on·off·status·remove는 MCP에서 직접 적용하고 remove는 묶음도 삭제한다.
- `bind`와 `status`의 응답은 묶음이 구조화되었는지, 구조 위반 목록, 메모장에 남은 줄 수를 함께 담는다. 위반은 요청을 거부하는 사유가 아니다. 에이전트가 회고 끝에 이 목록을 보고 문서를 고친다.
- `directives`의 `append`는 `log`가 가리키는 메모장이나 이력에 `text` 한 줄을 덧붙인다. 입력 검증은 이 핸들러가 맡는다: `log`가 두 값 중 하나가 아니거나, 이력인데 `kind`(`event`·`decision`·`removal`·`abandoned`)가 없거나 틀리거나 `origin`이 있거나, 메모장인데 `kind`가 있거나 `origin`(`user`·`agent`)이 틀리거나, 앞뒤 공백을 뺀 `text`가 비었거나, `text`가 1,024자를 넘으면 오류다. 메모는 압축 뒤마다 다시 읽는 짧은 기록이므로 길이를 제한하고, 글자당 3바이트인 글로 가득 채운 항목 하나도 메모장 한도 안에 들어가게 정한다. 길이 초과 오류는 실제 길이와 한도를 알리고, 줄이거나 여러 항목으로 나눠 다시 호출하라고 안내한다. 시각은 모델 인자가 아니라 서버가 호출 시점의 시계 값으로 넘긴다. 응답은 덧붙인 뒤의 묶음 요약, 메모장 줄 수, 메모장 바이트 수(`notepadBytes`), 회고 필요 여부(`retrospectiveDue`), 구조 위반 목록(`violations`)이다. 메모장이 3,072바이트 이상이거나 한도 초과 위반이 있으면 `retrospectiveDue`가 참이다. 한도에 닿기 전에 회고 신호를 주어야 메모장이 넘치기 전에 비울 수 있다. 구조화되지 않은 묶음의 `violations`는 빈 목록이고, 줄을 쓴 뒤 점검이 예외를 던져도 덧붙이기는 성공으로 응답하며 `violations`는 빈 목록이 되고 `retrospectiveDue`는 메모장 크기만으로 정해진다. 연결 여부나 다이얼과 무관하게 동작한다.

- `directives`의 `close`는 `through`(필수, `YYYY-MM-DDTHH:mm:ss.sssZ` 형식이면서 `new Date(through).toISOString()`이 같은 문자열을 내는 시각)까지의 메모장 줄을 지우고 이력을 한도 안으로 줄여 회고를 마감한다. 이 핸들러는 `through`의 형식만 검증하고 구조화 여부는 핵심 함수가 잠금 안에서 확인한다. 시각을 문자열 비교로 쓰므로 형식이 어긋나거나 존재하지 않는 날짜를 받으면 비교가 틀린다. 응답은 `status: "ok"`일 때 묶음 요약에 `clearedNotepadLines`·`notepadLines`·`droppedHistoryLines`를 더하고, 막는 위반이나 확인되지 않은 사라진 사용자 규칙이 있으면 `status: "rejected"`로 묶음 요약에 `violations`와 `displacedUserRules`를 더한다. 거부는 오류가 아니라 정상 응답이므로 호출자가 위반을 고친 뒤 다시 부를 수 있다. `user_confirmed: true`는 사라진 사용자 규칙만 통과시키고 위반은 통과시키지 못한다. 구조화되지 않은 묶음, 잠금 보유, 링크인 기록 파일은 오류다. 연결 여부나 다이얼과 무관하게 동작한다.

## Acceptance Criteria

### AC-workflow-request — Explicit contract

- 절대경로·task·action·intent가 잘못되면 요청을 거부한다.
- 상태 파일·원장은 생성하지 않고 다이얼의 비활성화를 보존한다.
- accepted 응답은 항상 `notice`를 담는다. `step` 요청의 notice는 `seiri:<step>`을 이름으로 지목하고, 다른 액션의 notice는 현재 단계의 seiri 스킬을 가리킨다.

### AC-dial-no-side-effects — dial은 참여 상태를 만들지 않음

- `dial` 호출은 invocation·ACK·actor 파일을 만들지 않는다.
- `dial`의 영속 쓰기는 런타임 밸브와 그 비추적성을 유지하는 설정 디렉터리의 ignore 파일로 제한한다. 사용자·프로젝트 기준선과 작업 원장은 쓰지 않는다.

## Last Updated

참여 요청·accepted 안내·다이얼 쓰기 계약의 내용과 근거가 바뀔 때 갱신한다.
