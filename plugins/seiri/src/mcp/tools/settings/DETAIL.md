# settings — Contract

## Requirements

- `initialScope`는 공통 `resolveInitialConfigScope`로 결정한다. project 존재 → user 존재 → 최초 project 순이며, `ruleDocs.scope`도 같은 초기값을 쓴다.

- 단일 도구가 `open`·`status`·`manifest`·`plan`·`sync` 다섯 `action` 을 제공한다. 런타임 밸브 조회·설정·해제는 `runtime` 도구의 `dial` 액션이 맡는다.
- `open` 은 로컬 설정 폼을 띄우고 bounded long-poll 로 저장·닫힘을 기다리며 서버는 `127.0.0.1` 에만 바인딩한다.
- 로컬 서버 가드는 `@ogham/http-kit` 을 재사용하고 토큰·Origin 검증을 재구현하지 않는다.
- 프로젝트 루트는 `@ogham/cross-platform` 의 `projectRoot(project_root?)` 로 해석하며 `process.cwd()` 폴백을 두지 않는다.
- 브라우저와 헤드리스 경로는 같은 `planRuleDocs`·`applyRuleDocs` 판정을 사용한다.
- `sync` 는 계획을 먼저 보여준 뒤에만 적용하고 드리프트한 파일은 `resync` 에 id 가 명시된 때만 덮어쓴다.
- `selections` 에서 빠진 id 는 배포 해제로 읽는다.
- `open` 대기는 `[1, MAX_WAIT_SECONDS]` 로 clamp 하고 `extra.signal` 을 전파한다.
- 종료 상태는 토큰 없는 origin 만 반환하며 `OGHAM_NO_BROWSER` 에서는 탭을 열지 않는다.

- UI 경로 탐색은 공통 API에 대응이 없는 `node:fs`의 `existsSync`를 사용합니다. 우선순위가 높은 위치에 읽기 실패가 발생하면 그 오류를 보고하기 위해 경로 선택과 읽기를 구분합니다.

## API Contracts

pending 재호출은 같은 서버 세션의 대기를 잇는다. 저장 뒤의 재호출은 저장할 때 기다리던 호출이 있었는지와 상관없이 브라우저를 다시 연다. 사용자가 탭을 닫았으면 호출이 보이지 않는 화면을 기다리기 때문이다. 브라우저와 헤드리스는 동일한 계획·적용 계약을 사용하고, 결과는 입력 action과 적용 여부를 구분한다. 구체 필드는 타입과 테스트에서 확인한다.

## Acceptance Criteria

### AC-settle-bounded — 유계 대기

- `open` 은 저장·닫힘·만료 셋 중 하나로 반드시 종결된다.

### AC-revision-match — 미리보기 일치

- 브라우저 미리보기 이후 대상이 바뀌면 적용하지 않는다.

### AC-loopback-only — 바인딩 격리

- 서버가 `127.0.0.1` 외 주소에서 접근 가능하지 않다.

### AC-plan-before-apply — 적용 전 계획

- `sync` 가 적용하는 대상이 같은 입력의 `plan` 대상과 일치한다.

### AC-omission-is-removal — 생략의 의미

- `selections` 에서 빠진 규칙이 배포에서 제거된다.

### AC-drift-explicit-resync — 드리프트 명시 덮어쓰기

- 드리프트한 파일은 `resync` 에 id 가 있을 때만 덮어쓰인다.

## Last Updated

설정 범위·미리보기·저장 계약의 내용과 근거가 바뀔 때 갱신한다.
