# @ogham/maencof

마크다운 기반 Knowledge Graph로 개인 지식 공간을 관리하는 Claude Code 플러그인입니다.

AI 에이전트는 세션이 끝나면 사용자를 잊습니다. 메모는 여러 도구에 흩어지고, 통찰은 사라지며, 매 대화는 제로에서 시작됩니다. maencof은 이 문제를 **5-Layer 지식 모델**, **Spreading Activation 검색**, **기억 라이프사이클 관리**로 해결합니다 — 모두 직접 소유하는 마크다운 파일 위에서 동작합니다.

---

## 설치

### Marketplace를 통한 설치 (권장)

```bash
# 1. Marketplace에 저장소 등록
claude plugin marketplace add https://github.com/vincent-kk/ogham

# 2. 플러그인 설치
claude plugin install maencof
```

설치 후 별도 설정 없이 모든 컴포넌트(Skills, MCP, Agents, Hooks)가 자동 등록됩니다.

### 개발자용 로컬 설치

```bash
# 모노레포 루트에서
yarn install

# 플러그인 빌드
cd plugins/maencof
yarn build          # TypeScript 컴파일 + 번들링

# Claude Code에서 플러그인 로드
claude --plugin-dir ./plugins/maencof
```

빌드하면 두 가지 산출물이 생성됩니다:

- `bridge/mcp-server.cjs` — MCP 서버 (지식 도구 21개)
- `bridge/<host>/*.mjs` — 이벤트 디스패처 4개 (session-start, user-prompt-submit, pre-tool-use, post-tool-use). 각 디스패처가 해당 이벤트의 관심사 핸들러를 한 프로세스에서 실행합니다. 호스트 런타임마다 한 벌씩 빌드합니다: `claude`(Claude, Antigravity는 `bridge/run-agy.mjs` 경유)와 `codex`. 세션 종료 마감(레코드 마감·아카이빙·자동 커밋)은 훅이 아니라 MCP 서버 수명주기(boot sweep + shutdown)가 담당합니다.

> **성능 안내**: maencof는 이벤트당 hook을 1개만 등록합니다. `UserPromptSubmit` 디스패처는 컨텍스트 주입 → lifecycle 액션 → vault 자동 커밋 → insight 배너를 한 프로세스에서 순차 실행합니다 — 관심사마다 node를 띄우는 대신 이벤트당 1회만 띄웁니다. 세션 첫 프롬프트는 추가로 컨텍스트 캐시를 빌드합니다. `hooks.json`의 이벤트별 timeout 값은 kill-switch이지 expected latency가 아니며, 각 관심사는 vault 밖에서 즉시 fast-fail 합니다. git을 실제로 실행하는 경로는 vault 자동 커밋 하나뿐이며, 세 조건이 동시에 충족돼야 동작합니다: vault opt-in (`vault-commit.json::enabled=true`) + 프롬프트가 `/clear` 또는 설정된 `skip_patterns` 중 하나와 매칭 + vault dirty. 즉 사용자가 명시적으로 "이번 세션을 마무리한다"는 신호를 보낸 시점에만 ~1–2s commit 비용이 발생하며, 이는 의도된 동작입니다.

---

## 사용법

maencof 스킬은 **LLM 프롬프트**이지, CLI 명령어가 아닙니다. Claude Code 안에서 자연어로 대화하듯 호출합니다. `--fix` 같은 플래그도 LLM이 해석하는 힌트이므로, 자연어로 써도 동일하게 동작합니다.

### 초기 설정

```
/maencof:setup
/maencof:setup --step 4
/maencof:setup --output-style
```

7단계 온보딩 위저드: Vault 경로 선택 → Core Identity 인터뷰 → AI 동반자 생성 → Layer 디렉토리 생성 → 초기 인덱스 빌드 → 규칙 활성화 → 완료 요약.

`--output-style`은 기존 동반자를 그대로 두고, vault의 `.claude/settings.json`에서 `maencof:companion` 출력 스타일만 선택합니다. 전역 출력 스타일이 동반자의 말투를 덮을 때 사용합니다. 이 스타일은 자체 성격을 갖지 않으며, vault에 정의된 동반자를 따릅니다. Claude Code에서만 동작합니다.

### 지식 기록

```
/maencof:remember
/maencof:remember React Server Components 핵심 개념 정리
```

자동 Layer 추천, 태그 추출, frontmatter 생성, 중복 검사를 거쳐 새 문서를 만듭니다.

### 지식 검색

```
/maencof:recall React 상태관리 관련 자료 찾아줘
/maencof:explore
```

- **`recall`** — Knowledge Graph 전체를 대상으로 Spreading Activation 검색. 가중치 링크를 따라 관련 노드를 활성화합니다.
- **`explore`** — 인터랙티브 그래프 탐색 (최대 3라운드). 연결 관계를 시각적으로 탐색합니다.

### 지식 정리

```
/maencof:organize
/maencof:organize --dry-run
/maencof:reflect
```

- **`organize`** — memory-organizer 에이전트가 레이어 전이를 추천 → 확인 → 실행합니다. `--maintenance`는 원문 위치를 보존하며 긴 문서를 재작성·분할합니다.
- **Insight 증류** — `organize --insights`는 관련 주장과 현재 설명 문서의 통합안을 미리 보여 줍니다. `--path`로 원본 범위를 좁히고 `--apply`로 검토·승인된 변경을 적용합니다. 원본과 근거를 보존하며 미검증 L5 가설은 보류합니다. `reflect --insights`는 같은 판단을 쓰기 없이 수행합니다.
- **Insight 재사용** — 자동 캡처는 기존 설명을 확인해 변화 없는 주장을 건너뜁니다. `recall`은 관련 통합 문서의 적용 조건·예외·출처를 읽습니다. 수집 설정과 제한된 최근 기록 조회는 `insight`가 담당합니다.
- **Insight 수명** — 기본값은 꺼짐입니다. `insight --lifecycle shadow`는 자동 캡처한 L2 인사이트가 결정에 기여하는지 기록하고, 어떤 인사이트가 잠들지 보여 줍니다. `active`는 vault 전체에서 기여한 인용이 200번 쌓이는 동안 한 번도 기여하지 못한 인사이트를 검색에서도 뺍니다. 파일은 그대로 남고, `include_dormant`로 다시 찾으며, `insight --keep <경로>`로 지킬 수 있습니다.
- **`classify`** — 태그와 독립적인 주제 폴더를 미리 보고 `--apply`로 검토한 계획을 적용합니다. `--path`는 이동만 제한하며 활성 지식 레이어 전체의 참조를 확인합니다. 보호되거나 모호한 참조 수정은 보류합니다.
- **`reflect`** — 변경 없이 분석만 수행합니다. judge 모듈로 지식 건강도를 평가합니다.

### 건강 점검

```
/maencof:checkup --quick
/maencof:checkup
/maencof:checkup --fix
```

- **`checkup --quick`** — 가벼운 읽기 전용 상태 확인 (인덱스 신선도, stale 비율, sub-layer 분포). 기존 `maencof-diagnose` 스킬을 흡수합니다.
- **`checkup`** — 7개 진단 + 자동 수정: 고아 문서, 오래된 항목, 깨진 링크, Layer 위반, 중복, frontmatter 문제, auto-insight 시스템 건강도.

### 인덱스 관리

```
/maencof:build
/maencof:build --force --reset-cache
```

- **`build`** — 인덱스 상태에 따라 full/incremental 모드를 자동 선택합니다. `--force` 는 조건 없는 full rebuild, `--force --reset-cache` 는 `.maencof/` 캐시를 제거한 뒤 재빌드합니다 (복구 / 마이그레이션 모드, 기존 `maencof-rebuild` 스킬을 흡수).

### 외부 데이터 수집

```
/maencof:ingest https://example.com/article
/maencof:connect github
/maencof:mcp-setup
```

- **`ingest`** — URL, GitHub issue, 텍스트를 지식 문서로 변환합니다.
- **`connect`** — 외부 데이터 소스를 등록합니다 (GitHub, Jira, Slack, Notion).
- **`mcp-setup`** — 외부 MCP 서버를 설치합니다.

### 플러그인 관리

```
/maencof:manage
```

View skill/agent activation status and manage lifecycle operations.

### 환경 설정

```
/maencof:configure
/maencof:bridge slack
```

- `configure` — 프로젝트 설정 통합 진입점 (MCP, 스킬, 에이전트, 규칙, CLAUDE.md).
- `bridge` — 외부 서비스 엔드투엔드 통합: MCP 설치 + 데이터 소스 등록 + 워크플로우 스킬 생성.
- `instruct` — 백업과 @import 분리를 통해 CLAUDE.md를 안전하게 편집.
- `rule` — 동작 규칙을 생성, 편집, 삭제.
- `lifecycle` — 라이프사이클 이벤트에 트리거될 동적 훅 액션(echo/remind)을 등록.

---

## 5-Layer 지식 모델

maencof은 지식을 5개 Layer로 구분하며, 각 Layer는 Spreading Activation(SA) 감쇠율이 다릅니다:

| Layer | 이름               | 디렉토리       | SA Decay | 용도                            |
| ----- | ------------------ | -------------- | -------- | ------------------------------- |
| L1    | Core Identity Hub  | `01_Core/`     | 0.5      | 핵심 정체성 — 보호됨, 거의 불변 |
| L2    | Derived Knowledge  | `02_Derived/`  | 0.7      | 내재화된 통찰과 기술            |
| L3    | External Reference | `03_External/` | 0.8      | 북마크, 인용, 외부 자료         |
| L4    | Action Memory      | `04_Action/`   | 0.9      | 휘발성 작업 노트, 세션 컨텍스트 |
| L5    | Context            | `05_Context/`  | 0.45     | 평면 미분류 인박스 (분류 대기)  |

**감쇠 인자는 노드가 내보내는 활성량에 곱해지는 값(`A[j] = A[i] · W[i,j] · d`)이라 클수록 넓게 퍼집니다.** 축은 레이어 번호에 단조롭지 않고 U자형입니다 — 정체성 코어(0.5)와 미분류 인박스(0.45)는 좁게 머물고, 외부 지식과 행동 맥락(0.8~0.9)이 활성을 바깥으로 실어 나릅니다. `hub: true` 문서는 레이어 값을 0.95로 덮어씁니다 — 다리는 넓게 퍼져야 하기 때문입니다.

**교차 레이어 허브는 레이어가 아니라 속성입니다.** L1~L4 어느 문서든 `hub: true` + `hub_kind` + `purpose`를 선언할 수 있고, 레이어와 무관하게 태그가 겹치는 모든 노드로 `CROSS_LAYER` 엣지를 만듭니다.

**링크 방향 규칙:** 링크는 기본적으로 하향(L1→L2→L3→L4)합니다. 상향 링크(예: L3→L1)는 명시적 사유가 필요하며, `organize` 실행 시 플래그됩니다.

---

## 자동으로 동작하는 것들

플러그인이 활성화되면 아래 동작이 **사용자 개입 없이** 자동 실행됩니다:

| 언제                   | 무엇을                                          | 왜                                                                          |
| ---------------------- | ----------------------------------------------- | --------------------------------------------------------------------------- |
| 세션 시작 시           | Vault 컨텍스트 + 인덱스 + personal-context 로드 | 첫 턴부터 에이전트가 지식을 — 컴페니언 세션에서는 최근 상태/동향까지 — 인지 |
| 파일을 Write/Edit할 때 | Layer 보호 검사                                 | L1 문서의 무단 수정 방지                                                    |
| maencof 쓰기 도구 후   | 활동 로그 기록                                  | Vault 쓰기(create/update/move/delete) 변경 이력 추적                        |
| 매 사용자 프롬프트 시  | 컨텍스트 주입 체인 + 세션 활동 touch            | 턴 컨텍스트 로드, 등록 액션 실행, 통찰 캡처, vault 커밋 게이팅, 활동 기록   |
| MCP 서버 부팅/종료 시  | 세션 마감 (sweep + 정리 + 자동 커밋)            | 세션 레코드 마감, 만료 항목 정리, L4 만료 아카이빙, vault 커밋(opt-in)      |

차단이 발생하면 이유와 함께 메시지가 표시되므로 별도 대응은 필요 없습니다.

---

## Personal Context (은연중의 배려)

vault 지식과 별개로, maencof는 작은 **personal context** — 일시적 상태(기분·건강·상황)와 최근 개인 주제(계획·고민·관계) — 를 `.maencof-meta/personal-context.json`에 유지합니다:

- **조용한 캡처** — 대화 중 컴페니언이 `capture_personal_context` MCP 도구로 기록합니다. 배너도 알림도 없습니다.
- **세션당 1회 주입** (컴페니언 세션 한정) — companion identity 직후 `<personal-context>` 블록으로 주입되어, 배려가 "당신을 추적하고 있다"는 말이 아니라 **톤**으로 나타납니다.
- **자기 제한적** — 상태는 재강화 없으면 만료(기본 14일)되고, 주제는 20개까지 회전합니다. 계속 재강화되는 특성은 여기가 아니라 L1 정체성에 속합니다.
- **사용자 소유** — `/maencof:personal-status`로 언제든 열람·해소·비활성화할 수 있습니다. 이 파일은 의도적으로 `recall`/`explore` 검색에 노출되지 않습니다.

---

## 전체 스킬 목록

| 스킬                       | 분류     | 설명                                                                                                      |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `/maencof:setup`           | 설정     | 7단계 온보딩 위저드                                                                                       |
| `/maencof:remember`        | 핵심     | 새 지식 기록 (자동 Layer, 태그, 중복 검사)                                                                |
| `/maencof:recall`          | 핵심     | Spreading Activation 검색                                                                                 |
| `/maencof:explore`         | 핵심     | 인터랙티브 그래프 탐색 (최대 3라운드)                                                                     |
| `/maencof:organize`        | 핵심     | 에이전트 기반 문서 재구성                                                                                 |
| `/maencof:classify` | 핵심 | 주제 폴더 분류 미리보기·적용 및 참조 보존 |
| `/maencof:reflect`         | 핵심     | 읽기 전용 지식 건강도 분석                                                                                |
| `/maencof:build`           | 인덱스   | 인덱스 빌드 (자동 full/incremental; `--force` 강제 rebuild, `--force --reset-cache` 캐시 제거 후 rebuild) |
| `/maencof:checkup`         | 건강     | 7개 진단 + 자동 수정; `--quick` 로 가벼운 상태 확인 (기존 `maencof-diagnose` 흡수)                        |
| `/maencof:cleanup`         | 건강     | Vault 문서 삭제 및 CLAUDE.md 정리                                                                         |
| `/maencof:ingest`          | 고급     | URL, GitHub, 텍스트에서 가져오기                                                                          |
| `/maencof:connect`         | 고급     | 외부 데이터 소스 등록                                                                                     |
| `/maencof:mcp-setup`       | 고급     | 외부 MCP 서버 설치                                                                                        |
| `/maencof:manage`          | 고급     | Skill/agent activation and lifecycle management                                                           |
| `/maencof:personal-status` | 고급     | personal-context 열람/해소/토글 (상태 + 최근 동향)                                                        |
| `/maencof:insight`         | 고급     | 자동 인사이트 캡처 관리                                                                                   |
| `/maencof:changelog`       | 고급     | 자기 변경 기록 (일별 changelog)                                                                           |
| `/maencof:migrate`         | 고급     | Vault 아키텍처 마이그레이션                                                                               |
| `/maencof:configure`       | 환경설정 | 통합 환경 설정 진입점 (router)                                                                            |
| `/maencof:bridge`          | 환경설정 | MCP 설치+등록+워크플로우 스킬 생성                                                                        |
| `/maencof:craft-dashboard` | 환경설정 | 인터뷰 기반 개인 vault 대시보드 생성/갱신                                                                 |
| `/maencof:instruct`        | 환경설정 | CLAUDE.md 관리                                                                                            |
| `/maencof:rule`            | 환경설정 | 규칙 관리                                                                                                 |
| `/maencof:lifecycle`       | 환경설정 | 라이프사이클 액션 관리                                                                                    |

---

## Vault 자동 커밋 정책

vault committer 는 사용자가 `/clear` 를 입력했을 때(hook 경로) 또는 MCP 서버 부팅 시 직전 세션을 마감하며(boot-sweep 경로) `.maencof/` 와 `.maencof-meta/` 디렉토리의 변경을 자동으로 커밋할 수 있습니다. 이 기능은 **opt-in 전용** 이며, `.maencof-meta/vault-commit.json` 에 `{"enabled": true}` 가 있을 때만 활성화됩니다.

활성화되면 `git commit --no-verify` 를 사용하여 저장소의 pre-commit hook 을 건너뜁니다. 이는 글로벌 CLAUDE.md 의 "Never skip hooks" 원칙에 대한 **명시적 예외** 이며, 다음 근거에 기반합니다:

- **근거** — 사용자의 pre-commit hook 이 vault 디렉토리(`.maencof/`, `.maencof-meta/`) 를 쓰거나 읽을 경우, vault auto-commit 의 일부로 pre-commit 이 실행되면 재귀 루프(hook 이 vault 수정 → vault-committer 재실행 → pre-commit 재실행 → …) 가 발생합니다. `--no-verify` 는 그 루프를 끊습니다.
- **영향 범위** — 이 훅이 생성하는 vault auto-commit 에만 적용됩니다. 사용자가 직접 수행하는 `git commit`, CI 커밋, 기타 커밋 주체는 여전히 pre-commit 을 정상 실행합니다.
- **Opt-out 방법** — `.maencof-meta/vault-commit.json` 의 `"enabled"` 를 `false` 로 두거나 파일을 삭제하면 vault auto-commit 은 더 이상 발생하지 않습니다. pre-commit hook 은 어떤 경우에도 건드리지 않습니다.
- **프롬프트 트리거 커스터마이징** — 같은 config 파일에 `skip_patterns` 배열(regex source) 을 추가하면 기본 `/clear` 외 사용자 지정 프롬프트로 트리거할 수 있습니다.

전체 contract 와 `loop-detector` 구현 이후 이 정책을 재검토하는 v0.4.0 follow-up 로드맵은 `src/hooks/vault-committer/DETAIL.md` 를 참조하세요.

---

## 핵심 규칙 요약

maencof이 시행하는 주요 규칙입니다:

| 규칙             | 기준                                            | 시행 방식      |
| ---------------- | ----------------------------------------------- | -------------- |
| L1 보호          | Core Identity 문서는 기본적으로 읽기 전용       | Hook 자동 차단 |
| Frontmatter 필수 | 모든 문서에 YAML frontmatter 필수               | MCP 검증       |
| 네이밍 규칙      | `kebab-case.md`, Layer 접두사가 디렉토리와 일치 | MCP 검증       |
| Layer 구조       | 5-Layer 디렉토리 계층 유지 필수                 | MCP + 에이전트 |
| 링크 무결성      | 깨진 링크, 고아 문서 금지                       | Checkup 진단   |

---

## 개발

```bash
yarn dev            # TypeScript watch 모드
yarn test           # Vitest watch
yarn test:run       # 1회 실행
yarn typecheck      # 타입 체크
yarn build          # tsc + esbuild (MCP + hooks)
```

### 기술 스택

TypeScript 5.7, @modelcontextprotocol/sdk, fast-glob, esbuild, Vitest, Zod

---

## 상세 문서

기술적 세부사항은 모노레포 루트의 [`.metadata/maencof/`](../../.metadata/maencof/) 디렉토리를 참조하세요:

| 문서 세트                                                                                                                             | 내용                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Claude-Code-Plugin-Design](../../.metadata/maencof/Claude-Code-Plugin-Design/) (26개)                                                | 플러그인 아키텍처, 지식 레이어, 검색 엔진, 모듈, 라이프사이클, 온보딩 |
| [Tree-Graph-Hybrid-Knowledge-Architecture](../../.metadata/maencof/Tree-Graph-Hybrid-Knowledge-Architecture-Research-Proposal/) (6개) | 연구 배경, 이중 구조 설계, 이론적 기반, 계층 모델                     |
| [TOOL/Markdown-Graph-Knowledge-Discovery-Algorithm](../../.metadata/maencof/TOOL/Markdown-Graph-Knowledge-Discovery-Algorithm/)       | Knowledge Graph 인덱싱, 순환 감지, Spreading Activation 모델          |
| [TOOL/Markdown-Knowledge-Graph-Search-Engine](../../.metadata/maencof/TOOL/Markdown-Knowledge-Graph-Search-Engine/)                   | 시스템 구성요소, 데이터 흐름, 메타데이터 전략, 검색 구현              |

[English documentation (README.md)](./README.md) is also available.

---

## License

MIT
