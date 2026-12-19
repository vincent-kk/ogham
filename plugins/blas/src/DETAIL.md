# src — Contract

## Requirements

- `version.ts` 는 자동 생성 파일이며 직접 수정하지 않는다.
- 상수와 타입은 소유 주제별로 한 파일에 둔다. 파일 이름이 곧 주제이므로 검색으로 소비자를 찾을 수 있다.

## API Contracts

- `src/index.ts` 는 named re-export 만 담는 공개 진입점이다.
- 배포 진입점은 esbuild 산출물이다: MCP 서버(원본 `mcp/serverEntry/`)와 설정 화면(`public/settings.html`).

## Acceptance Criteria

### AC-standing-size — 상시 크기 상한

- 배포되는 규칙 파일, 스킬 본문, 도구 표면이 선언된 상한을 넘지 않는다.
- 상한을 넘는 변경은 상한 상수와 사유를 함께 바꾼다. 상시 로드되는 문구가 조용히 늘어나지 않게 하기 위함이다.
- 목적 스킬의 설명은 그 스킬이 맡는 글의 종류와 쓰는 때를 밝힌다. 모델이 설명만 보고 스킬을 고르기 때문이다.

### AC-boundary-wiring — 경계 배선

- 상수가 서로 다른 산출물(브라우저 스크립트, 빌드 스크립트, 서버)에 같은 값으로 나타난다. 이 산출물들은 상수 파일을 import 할 수 없으므로 배선 검증이 일치를 고정한다.
- 배포된 MCP 번들이 선언된 도구 목록과 객체 입력 스키마를 노출한다.

## Boundary Exemptions

### `version.ts` — Generated version constant has no entry point

- **Consumers**: `**/src/**`
- **Direct import**: `allowed`
- **Reason**: `version.ts` 는 생성기가 만드는 단일 상수 파일이고 아무것도 import 하지 않는다. 배럴을 경유시키면 `src → mcp → server → src` 순환이 생기므로, 이 참조는 경계를 넘는 대신 면책을 받는다.

## Last Updated

배송 표면·상한·경계 계약의 내용과 근거가 바뀔 때 갱신한다.
