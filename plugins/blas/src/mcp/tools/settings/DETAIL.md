# settings — Contract

## Requirements

- `initialScope` 는 배포된 파일을 사실로 삼는다. 두 범위 중 계층 보고의 `deployed` 가 참인 쪽이며, 둘 다 참이면 `project` 다. 둘 다 배포되지 않았을 때만 설정 스냅샷의 `initialScope` 를 쓴다. 범위를 옮기고 남은 설정 파일은 사실이 아니므로, 그것 때문에 옛 범위가 다시 열리면 안 된다.
- 헤드리스 `plan` 과 `sync` 는 `scope`, `level`, `tastes` 셋 모두를 요구한다. `[]` 는 취향을 하나도 고르지 않는 유효한 값이고, `null` 이나 생략은 오류다.
- `sync` 는 `plan` 이 돌려준 식별값 문자열을 요구한다. 식별값이 없으면 아무것도 쓰지 않고 오류를 던진다.
- 브라우저 저장과 헤드리스 `sync` 는 같은 `persistSave` 를 쓴다. 정책의 새 사본이 놓였을 때(`landed`)만 설정 파일을 쓴다. 정책이 낡아 놓이지 않았는데 설정만 바뀌면 화면과 배포본이 어긋난다. 새 사본은 놓였으나 다른 범위의 사본을 지우지 못했으면(`applied` 거짓) 설정은 쓰되 저장을 완료로 치지 않고 `Other scope not retired`로 알리며, 대기 중인 호출을 끝내지 않는다.
- `open` 은 대기 시간을 `[1, MAX_WAIT_SECONDS]` 로 제한하고, 종료 상태에는 토큰 없는 origin 만 돌려준다.
- 규칙 줄 문구는 서버 콜백이 호출될 때마다 다시 읽는다.
- 상태 `warnings` 는 설정 계층 읽기에서 나온 메시지를 그대로 담는다.

## API Contracts

입력과 출력 필드는 `types/settingsContract.ts` 가, 웹 경로의 본문 검증은 `types/settingsTypes.ts` 가 정본이다. 페이지가 읽는 상태 형태도 같은 파일에 있으며 화면 구조(DOM 계약)는 페이지 모듈이 소유한다.

## Acceptance Criteria

두 테스트 파일이 모든 요구를 고정하므로 별도의 인수 기준 묶음을 선언하지 않는다.

## Last Updated

범위 결정 규칙, 필수 입력, 저장 계약이 바뀔 때 갱신한다.
