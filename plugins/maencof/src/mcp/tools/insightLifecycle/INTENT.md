# insightLifecycle

## Purpose

`insight_lifecycle` 도구 — 인사이트 수명의 현황을 보여 주고, 사용자가 정한 보호·복귀·물림을 남긴다.

## Conventions

이 도구가 없으면 스킬이 기록 파일을 직접 고쳐 써야 하고, 그러면 동시에 쓰던 세션의 사건이 지워진다.

## Boundaries

### Always do

- 사건은 `core/insightLifecycle` 로만 덧붙이고, 현황은 읽기만 수행

### Ask first

- 입출력 스키마 변경

### Never do

- 충돌에서 어느 쪽이 물려질지 도구가 판정
- 문서 파일의 수정·이동·삭제
