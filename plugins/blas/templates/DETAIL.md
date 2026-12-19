# templates — Contract

## Requirements

- 매니페스트의 `lines` 배열 순서가 곧 배포 순서다. 같은 적용 범위 묶음 안에서 줄은 이 순서로 놓인다.
- 규칙 파일 하나는 한 줄만 담는다. 줄바꿈이 들어 있으면 합쳐진 정책 파일의 묶음 구조가 깨지므로 읽는 쪽이 거부한다.
- 한 줄은 1,000자 미만이다. 규칙은 매 세션 컨텍스트에 실리므로 줄 하나가 커지는 비용을 막는다.
- `grounding`은 줄을 넣은 근거를 유지보수자에게 남기는 필드이며 배포 파일에 실리지 않는다.
- 매니페스트의 `minLevel`은 취향 줄에만 둔다. 그 수준보다 낮은 퇴고 수준에서는 취향을 고를 수 없다.

## API Contracts

- `rules/manifest.json` — `{ version, lines[] }`. 줄마다 `key`, `kind`(basic, level, taste), `scope`(both, write, revise), `title`, `description`, `grounding`, 선택적 `minLevel`을 가진다.
- `rules/<key>.md` — 해당 줄의 문구와 줄바꿈 하나. 읽는 쪽이 끝의 공백을 잘라낸다.

## Acceptance Criteria

모든 기준은 `src/core/ruleFile`의 `AC-composition` 시험이 매니페스트와 파일 집합의 일치, 줄 길이, 줄 수를 고정한다. 이 문서는 별도 기준 묶음을 선언하지 않는다.

## Last Updated

매니페스트 형식이나 규칙 파일의 형식 계약이 바뀔 때 갱신한다.
