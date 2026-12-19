# blas — 블루프린트

> 이 문서는 blas 플러그인의 구조와 데이터 구성을 적는다. 정해진 것은 그대로 적고, 제안과 정하지 않은 것은 그렇게 표시했다. 규칙의 문구는 [rules.md](./rules.md)에, 구현 순서는 [plan.md](./plan.md)에, 구현하며 내린 구조 결정은 [adr.md](./adr.md)에, 근거는 [research/](./research/)에, 배경은 [README.md](./README.md)에 있다.

## 1. 개요

blas는 문서를 퇴고하는 Claude Code 플러그인이다. [blader/humanizer](https://github.com/blader/humanizer)가 프롬프트 하나로 하던 일을 세 층으로 나눈다.

**하는 일**

- 어떤 글에도 통하는 기본과 글쓴이의 취향을 규칙으로 배포한다.
- 글의 목적에 맞는 형식으로 문서를 퇴고한다.

**하지 않는 일**

- 모든 응답의 모양을 바꾸지 않는다. 그것은 output style이 하는 일이다. blas는 문서를 쓰거나 고칠 때만 일한다.
- 글쓴이의 말투를 저장하거나 흉내 내지 않는다. 목적에 맞는 좋은 글을 겨냥한다.
- 특정 언어의 문법이나 낱말에 묶인 규칙을 두지 않는다. 규칙과 스킬은 영어로 쓰고, 다른 언어에 적용하는 일은 모델에 맡긴다.
- 정규식으로 문체 징후를 찾는 탐지기를 두지 않는다. 이런 탐지기는 언어에 묶인다.
- 한 호스트나 한 운영체제에만 있는 기능에 기대지 않는다. blas는 Claude와 Codex, macOS와 Windows에서 같이 동작한다.
- 입력 시점에 스킬 사용을 유도하지 않는다. 스킬은 설명만 보고 불린다.
- 고치지 않고 검토만 하는 스킬을 따로 두지 않는다.
- 고치기 전과 후를 비교하는 기능을 두지 않는다. 파일을 고치면 호스트가 차이를 보여 주고, 저장소 안의 문서는 깃이 이전 내용을 갖고 있다.
- 인공지능 탐지기를 피하는 것을 목표로 삼지 않는다.

## 2. 세 층

| 층 | 정하는 때 | 담는 것 | 두는 곳 |
|---|---|---|---|
| 기본 (필수 규칙) | 정하지 않는다. 항상 켜져 있다. | 어떤 글에도 통하는 글쓰기의 기본을 담는다. | 규칙 파일 `blas_writing-policy.md` |
| 취향 (조각 규칙) | setup에서 한 번 정한다. | 글쓴이가 고른 습관을 담는다. | 규칙 파일 `blas_writing-policy.md` |
| 목적 (스킬) | 요청마다 골라 쓴다. | 글의 종류마다 지켜야 할 형식과 절차를 담는다. | 플러그인의 `skills/` |

**층을 나누는 원칙**

- 한 항목은 한 층만 맡는다. 글의 목적에 따라 달라지는 것은 스킬에만 쓰고, 규칙에는 쓰지 않는다. 조사에서 모델은 서로 부딪히는 지시를 우선순위 규칙대로 따르지 않았다.
- 레퍼런스 선언은 규칙이나 스킬을 압축하는 역할을 한다. 레퍼런스가 있으면 레퍼런스만 적고 설명을 붙이지 않는다. 모델이 학습에서 충분히 본 레퍼런스만 쓴다.
- 모델에 닿아야 하는 것은 모두 규칙이나 스킬로 싣는다. 이 두 길은 호스트가 대신 실어 준다.
- 파일 쓰기, 경로 찾기, 브라우저 열기는 공용 패키지로만 한다. 두 호스트와 두 운영체제에서의 동작을 공용 패키지가 보장한다.

## 3. 패키지 구조

seiri의 구조를 따른다.

```
plugins/blas/
├── INTENT.md                        # 플러그인의 계약과 공개 경계
├── DETAIL.md                        # 계약의 세부와 수용 기준
├── README.md                        # 영문 사용 안내
├── README-ko_kr.md                  # 한국어 사용 안내
├── package.json                     # @ogham/blas
├── .claude-plugin/
│   └── plugin.json                  # 원본 매니페스트 (skills, mcpServers)
├── .mcp.json                        # 도구 서버 등록
│
├── templates/                       # ① 기본과 취향: 규칙 줄의 원본
│   ├── INTENT.md
│   ├── DETAIL.md
│   └── rules/
│       ├── manifest.json            # 규칙 줄의 목록: 이름, 갈래, 적용 범위, 설명
│       ├── maxims.md                # 규칙 줄 하나가 파일 하나 (문구만 담는다)
│       ├── concision.md
│       ├── keep-claims.md
│       ├── keep-facts.md
│       ├── level-proofread.md       # 퇴고 수준은 수준마다 파일 하나
│       ├── level-copyedit.md
│       ├── level-line-edit.md
│       ├── level-rewrite.md
│       ├── full-terms.md
│       ├── positive-form.md
│       ├── concrete-language.md
│       ├── operation-contract.md
│       ├── stated-premises.md
│       └── outside-reader.md
│
├── skills/                          # ② 목적: 글의 종류마다 하나
│   ├── essay/SKILL.md               # 편지, 수필
│   ├── changelog/SKILL.md           # 변경 설명
│   ├── persuasion/SKILL.md          # 설득하는 주장문
│   ├── logic/SKILL.md               # 논리 전개
│   ├── specification/SKILL.md       # 명세, 절차, 참조 문서
│   └── setup/SKILL.md               # 규칙 고르기 (사용자만 부른다)
│
├── src/                             # ③ 도구 서버
│   ├── INTENT.md
│   ├── DETAIL.md
│   ├── index.ts                     # 패키지 진입점
│   ├── version.ts                   # 버전 상수 (자동 생성)
│   ├── constants/                   # 파일 이름, 경로 조각, 상한, 도구 이름
│   ├── types/                       # 규칙 목록, 설정 타입
│   ├── core/
│   │   ├── utils/                   # 저장소의 뿌리 찾기
│   │   ├── ruleFile/                # 규칙 파일 짜기, 배포, 변경 감지
│   │   └── config/                  # 사용자와 저장소의 설정 층
│   └── mcp/
│       ├── server/                  # 도구 서버
│       ├── serverEntry/             # 실행 진입점
│       ├── tools/
│       │   └── settings/            # 설정 화면 열기, 상태, 계획, 적용
│       │       └── webServer/       # 설정 화면을 내는 로컬 서버
│       └── pages/
│           └── settings/            # 설정 화면 원본 (HTML, CSS, JS)
│
├── scripts/                         # 빌드: 도구 서버, 설정 화면
├── e2e/                             # 설정 화면의 시험
│
├── bridge/                          # 생성물: 묶인 도구 서버
├── public/                          # 생성물: settings.html
├── plugin.json                      # 생성물: plugin compiler 산출
├── mcp_config.json                  # 생성물
└── .codex-plugin/                   # 생성물
```

**구조에 걸리는 저장소 규칙**

- `bridge/`, `public/`, 루트 `plugin.json`, `mcp_config.json`, `.codex-plugin/`은 생성물이라 손으로 고치지 않는다.
- 스킬은 도구를 `mcp__plugin_blas_tools__<도구>` 전체 이름으로 가리킨다.
- 공유 패키지는 패키지 루트에서만 가져온다.
- `src/core/` 아래의 `ruleFile`과 `config`는 각각 계약을 가진 하위 모듈이므로, 저마다 `INTENT.md`와 진입점을 둔다.
- 설정 화면을 내는 로컬 서버는 `settings` 도구 아래에 둔다. 도구와 서버를 형제로 두면 서로를 가져오는 순환이 생긴다.
- 훅이 없으므로 `hooks/`, `libs/`, 훅 빌드 스크립트를 두지 않는다.

## 4. 층별 구성

### 4.1 규칙 파일

규칙 줄은 플러그인 안에서는 줄마다 파일 하나로 두고, 배포할 때 고른 것만 `blas_writing-policy.md` 파일 하나로 합친다. 규칙마다 파일을 배포하면 호스트가 파일마다 붙이는 머리 줄이 규칙 본문보다 길어진다.

```text
When writing or revising a document:
- Follow Grice's maxims.
- Omit needless words.
- Write terms in full.
- Put statements in positive form.
- Use definite, specific, concrete language.
When writing a document:
- Explain an operation as precondition, action, result.
- Argue from stated definitions and premises.
- Write for a reader who lacks your context.
When revising a document:
- Revise as a copyedit.
- Keep every claim as strong as the source states it: the same certainty, scope and frequency.
- Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

- 위는 모든 줄을 켠 파일이며 587자다. 취향을 하나도 고르지 않으면 312자다.
- 줄은 적용 범위별로 묶는다. 적용 범위 줄이 묶음을 가르는 구분이자 머리다. 적용 범위가 없으면 규칙이 output style처럼 모든 응답을 바꾼다.
- 줄에 표시나 열쇠말을 붙이지 않는다. 무엇을 골랐는지는 설정 파일에 적어 두므로, 배포된 파일을 다시 읽을 필요가 없다.
- 고른 내용을 바꾸면 규칙 파일을 통째로 다시 쓴다. 누가 배포된 파일을 손으로 고쳤더라도 그 수정은 무시하고 덮어쓴다.
- 파일 이름은 seiri와 filid의 규칙 파일처럼 `<플러그인>_<주제>.md` 꼴이다. 밑줄은 플러그인 이름 뒤에만 쓰고, 주제 안의 낱말은 붙임표로 잇는다.

### 4.2 기본

`maxims`, `concision`, `keep-claims`, `keep-facts` 네 줄이며, 고르지 않고 항상 들어간다. 앞의 둘은 쓸 때와 고칠 때에, 뒤의 둘은 고칠 때에 적용된다.

### 4.3 퇴고 수준

고쳐 쓸 때 얼마나 바꿔도 되는지를 정하는 손잡이이며, 규칙 파일의 한 줄로 실린다. 사실을 더해도 되는지와 글이 길어져도 되는지를 이 손잡이 하나가 정한다.

| 수준 | 우리말 | 문구 | 바꿔도 되는 것 |
|---|---|---|---|
| `proofread` | 교정 | `Revise as a proofread.` | 오탈자와 표기만 바꾼다. |
| `copyedit` | 교열 | `Revise as a copyedit.` | 낱말과 문장을 다듬고, 뜻과 사실과 구조와 길이는 그대로 둔다. |
| `line-edit` | 윤문 | `Revise as a line edit.` | 문장을 합치고 나누고 순서를 바꾸며, 뜻과 사실은 그대로 둔다. |
| `rewrite` | 고쳐 쓰기 | `Revise as a rewrite.` | 구조를 바꾸고 사실을 더할 수 있다. |

기본값은 교열이다.

### 4.4 취향

setup에서 고른 줄만 들어간다. 양쪽에서 고르는 축이 아니라, 적용 조건을 스스로 가진 짧은 습관이다.

| 이름 | 뜻 | 적용 범위 | 교정에서 |
|---|---|---|---|
| `full-terms` | 줄임말을 쓰지 않는다. | 쓸 때와 고칠 때 | 고를 수 없다 |
| `positive-form` | 부정문 대신 긍정문으로 쓴다. | 쓸 때와 고칠 때 | 고를 수 없다 |
| `concrete-language` | 강조어 대신 구체적인 말과 수치를 쓴다. | 쓸 때와 고칠 때 | 고를 수 없다 |
| `operation-contract` | 동작을 설명할 때 사전조건, 행위, 결과를 함께 밝힌다. | 쓸 때만 | 고를 수 있다 |
| `stated-premises` | 논증은 정의와 전제를 밝힌 데서 시작한다. | 쓸 때만 | 고를 수 있다 |
| `outside-reader` | 맥락을 모르는 독자를 향해 쓴다. | 쓸 때만 | 고를 수 있다 |

- 부딪히는 두 줄은 함께 배포하지 않는다.
- 낱말을 바꾸는 취향 셋은 고쳐 쓸 때에도 적용된다. 오탈자와 표기만 바꾸는 교정 수준과 부딪히므로, 교정을 고르면 설정 화면에서 꺼진다.
- 내용을 더하는 취향 셋은 문서를 새로 쓸 때에만 적용된다. 퇴고 수준과 겹치는 상황이 없으므로 어느 수준에서나 고를 수 있다.
- 거리, 꾸밈, 밀도 같은 문체는 규칙으로 적지 않는다.

### 4.5 목적 스킬

스킬은 글의 목적을 맡는다. 글쓴이는 규칙을 한 번 정해 두고, 고치는 글에 따라 스킬을 바꿔 쓴다.

목적 스킬의 이름은 글의 종류를 가리키는 명사다. 사용자는 이 이름으로 글의 종류를 고른다.

| 스킬 | 맡는 글 | 지키는 형식 |
|---|---|---|
| `essay` | 편지, 수필 같은 개인 산문 | 글쓴이의 목소리, 일화, 의도한 리듬을 지킨다. |
| `changelog` | 변경 설명, 풀 리퀘스트 본문, 변경 기록 | 요약 줄, 식별자, 수치를 그대로 두고 원문보다 길게 쓰지 않는다. |
| `persuasion` | 설명하고 설득하는 주장문 | 주장, 근거, 근거가 주장을 받치는 이유, 한계를 지킨다. |
| `logic` | 단계별 논리 전개 | 단계의 순서, 정의, 이어 주는 말을 지킨다. |
| `specification` | 명세, 절차, 참조 문서 | 목록, 표, 번호 붙은 단계, 요구 수준을 나타내는 말을 지킨다. |

글의 목적과 무관한 스킬은 `setup` 하나다. 퇴고 수준과 취향을 고르는 스킬이며, 사용자만 부른다.

- 목적 스킬은 사용자가 직접 부를 수도 있고, 모델이 스킬 설명을 보고 스스로 부를 수도 있다. 그래서 스킬 설명은 어떤 글에 쓰는 스킬인지를 분명히 적어야 한다.
- 스킬 본문에는 그 목적에만 해당하는 형식만 적는다. 기본, 퇴고 수준, 취향은 규칙이 이미 싣고 있으므로 되풀이하지 않는다.
- 퇴고하는 글의 본문은 blas의 영역이고, 그 글을 둘러싼 응답은 output style의 영역이다.
- humanizer의 26개 패턴은 개인 산문에 가장 잘 맞으므로, `essay`의 재료가 되는 것이 출발점이다.

## 5. 도구와 화면

도구 서버 이름은 `tools`이고, 도구는 `settings` 하나다. 화면도 설정 화면 하나다.

### 5.1 `settings` 도구

seiri의 `settings` 도구와 같은 동작을 가진다.

| 동작 | 하는 일 |
|---|---|
| `open` | 설정 화면을 브라우저에 띄우고, 사용자가 저장하거나 닫을 때까지 기다린다. |
| `status` | 설정에 적힌 수준과 취향, 그리고 배포된 규칙 파일이 설정대로인지를 돌려준다. |
| `manifest` | 고를 수 있는 규칙 줄의 목록을 돌려준다. |
| `plan` | 고른 내용으로 규칙 파일이 어떻게 바뀔지를 미리 계산하고, 그 계획의 식별값을 돌려준다. |
| `sync` | 계획의 식별값을 받아 고른 내용을 설정에 적고 규칙 파일을 다시 쓴다. 계획이 낡았으면 쓰지 않는다. |

- 화면을 띄울 수 없는 환경에서는 `manifest`, `plan`, `sync`를 차례로 불러 같은 일을 한다.
- Codex에서는 도구 서버가 작업 폴더를 알 수 없으므로, 모든 동작이 `project_root`를 선택 인자로 받는다.

### 5.2 설정 화면

seiri의 설정 화면이 만들어지고 뜨는 방식을 그대로 따른다.

| 단계 | 방식 | 선례 |
|---|---|---|
| 원본 | `src/mcp/pages/settings/`에 HTML, CSS, JS를 따로 둔다. | seiri |
| 빌드 | 스크립트가 셋을 한 파일로 합치고 줄여 `public/settings.html`을 만든다. 상태가 들어갈 자리표시자가 빠지면 빌드가 실패한다. | seiri의 `build-settings-html.mjs` |
| 서버 | `node:http`로 `127.0.0.1`의 빈 포트에 연다. 주소에 일회용 토큰을 붙인다. | seiri의 `startSettingsServer` |
| 요청 검사 | 로컬 주소인지, 토큰이 맞는지, 요청의 출처와 형식이 맞는지를 차례로 본다. | `@ogham/http-kit` |
| 열기 | 운영체제의 기본 브라우저로 연다. 환경 변수 `OGHAM_NO_BROWSER`가 있으면 열지 않는다. | `@ogham/cross-platform`의 `openBrowser` |
| 기다림 | 도구가 `wait_seconds`만큼 기다린다. 기본은 300초이고 1초에서 600초 사이다. | seiri |
| 결과 | 저장했으면 요약을, 닫았으면 닫았다는 것을, 시간이 다 됐으면 진행 중이라는 것과 주소를 돌려준다. 진행 중이면 서버가 살아 있어 다시 열 수 있다. | seiri |
| 종료 | 5분 동안 요청이 없으면 서버를 닫는다. | seiri |

화면에 놓이는 것은 넷이다.

| 구역 | 내용 |
|---|---|
| 배포 위치 | 사용자 영역과 저장소 영역 가운데 하나를 고른다. 처음에는 사용자 영역이 골라져 있다. 고른 영역의 뜻과 실제 경로를 두 줄로 보여 준다. |
| 퇴고 수준 | 교정, 교열, 윤문, 고쳐 쓰기 가운데 하나를 고른다. |
| 취향 | 여섯 줄을 켜고 끈다. 고른 수준에서 고를 수 없는 줄은 꺼진 채로 보이고, 까닭이 옆에 적힌다. |
| 미리 보기 | 지금 고른 대로 만들어질 규칙 파일과, 이미 배포된 파일과의 차이를 보여 준다. |

- 배포 위치를 바꾸면 규칙 파일을 복사하지 않고 옮긴다. 두 영역에 서로 다른 규칙 파일이 함께 실리는 일을 막는다. seiri가 이렇게 한다.
- 배포 위치를 고르는 부분은 `@ogham/cross-platform`의 설정 화면 계약을 따른다. deilen의 설정 화면이 그 계약의 기준 구현이다.

### 5.3 공용 패키지에서 쓰는 것

| 일 | 패키지 | 내보낸 이름 |
|---|---|---|
| 규칙 파일을 Claude의 규칙 경로와 Codex의 `AGENTS.md` 구역에 쓰기 | `@ogham/agent-artifacts` | `createRuleDocumentManager`, `inspectRuleDocumentStatus` |
| 사용자와 저장소의 설정 층 | `@ogham/cross-platform` | `resolveConfigLayers`, `writeConfigLayer`, `buildConfigScopeState`, `resolveInitialConfigScope` |
| 경로 | `@ogham/cross-platform` | `projectRoot`, `pluginRoot`, `resolveContainedPath` |
| 규칙 파일 읽기 | `@ogham/cross-platform` | `readUtf8FileIfExistsSync`, `readSection`, `sectionMarkers` |
| 브라우저 열기 | `@ogham/cross-platform` | `openBrowser`, `NO_BROWSER_ENV` |
| 요청 검사와 응답 | `@ogham/http-kit` | `generateToken`, `inspectRequest`, `parseBody`, `sendJson`, `escapeJsonForHtml` |

- 서버를 여는 일은 공용 패키지에 없다. seiri와 deilen 모두 `node:http`를 직접 쓴다.
- 파일을 쓰고 잠그는 일과 상태 폴더의 경로는 위의 함수들이 안에서 처리한다. blas가 그 낮은 함수들을 직접 부르지 않는다.
- 새로 짜야 하는 것은 규칙 목록과 고른 내용으로 파일 본문을 짜는 일이다.
- `@ogham/session-finalizer`는 쓰지 않는다. 설정 화면의 서버는 5분 동안 요청이 없으면 스스로 닫힌다.
- 처음 설정할 때 사용자 영역이 골라지도록, `resolveInitialConfigScope`에 기본 위치를 받는 선택 인자를 더한다.
- deilen은 파일 쓰기를 자체 함수로 한다. blas는 공용 패키지의 함수를 쓴다.

## 6. 데이터 구성

### 6.1 위치

| 데이터 | 위치 | 깃 | 쓰는 주체 |
|---|---|---|---|
| 규칙 줄의 원본 | `plugins/blas/templates/rules/` | 플러그인에 들어 있다. | 개발자 |
| 규칙 파일 (Claude, 사용자 영역) | `~/.claude/rules/blas_writing-policy.md` | 해당 없다. | `settings` 도구 |
| 규칙 파일 (Claude, 저장소 영역) | `<저장소>/.claude/rules/blas_writing-policy.md` | 커밋한다. | `settings` 도구 |
| 규칙 파일 (Codex) | `AGENTS.md`의 표시된 구역. 사용자 영역은 `~/.codex/` 아래다. | 저장소 영역이면 커밋한다. | `settings` 도구 |
| 사용자 설정 | Claude에서는 `~/.claude/plugins/blas/config.json`, Codex에서는 `~/.codex/plugins/blas/config.json` | 해당 없다. | `settings` 도구 |
| 저장소 설정 | `<저장소>/.blas/config.json` | 커밋한다. | `settings` 도구 |

- 경로는 직접 조립하지 않고 공용 패키지로 얻는다. `~/.claude`는 환경 변수에 따라 다른 곳일 수 있다.
- Codex에서 규칙 구역의 표시는 `<!-- BLAS:START:blas_writing-policy.md -->`와 `<!-- BLAS:END:blas_writing-policy.md -->`다. `@ogham/agent-artifacts`가 붙인다.
- 플러그인이 설치된 폴더에는 쓰지 않는다.

### 6.2 규칙 줄의 원본

`templates/rules/`에는 규칙 줄마다 파일이 하나씩 있고, 파일에는 배포되는 문구만 들어 있다. `manifest.json`이 그 파일들을 설명한다.

| 필드 | 뜻 |
|---|---|
| `key` | 규칙 줄의 이름이다. 파일 이름과 같고, 설정에 고른 것을 적을 때 쓴다. |
| `kind` | 갈래다. `basic`, `level`, `taste` 가운데 하나다. |
| `scope` | 적용 범위다. `both`, `write`, `revise` 가운데 하나다. |
| `title` | 설정 화면에 보이는 이름이다. |
| `description` | 설정 화면에 보이는 한 줄 설명이다. |
| `grounding` | 규칙을 만든 근거다. 배포되지 않는다. |
| `minLevel` | 고쳐 쓸 때에도 적용되는 취향에만 있다. 이 줄을 고를 수 있는 가장 낮은 수준이다. |

- 배포할 때는 설정에 적힌 수준과 취향에 맞는 파일을 읽어, 적용 범위별로 묶어 합친다.
- 플러그인이 새 판에서 문구를 바꾸면, 배포된 파일이 지금 설정으로 짠 결과와 달라진다. `status`가 이것을 알리고, 다시 저장하면 새 문구로 덮어쓴다.
- seiri는 템플릿 파일의 해시를 빌드 때 목록에 넣는다. blas는 배포된 파일을 짠 결과와 통째로 비교하므로 그 단계가 없다.

### 6.3 `.blas/` 폴더

저장소 영역을 골랐을 때 생기며, 저장소 설정 `config.json` 하나를 둔다. 이 파일은 커밋한다.

- 폴더를 만들고 저장소의 뿌리를 찾는 방식은 seiri의 `.seiri/`를 따른다. 저장소의 뿌리는 가장 가까운 `.git`을 위로 찾아 정한다.
- 깃에서 뺄 임시 파일이 없으므로, seiri와 달리 폴더 안에 `.gitignore`를 쓰지 않는다.

### 6.4 설정

무엇을 골랐는지를 설정 파일에 둔다. 항목 이름은 임시다.

| 항목 | 뜻 | 기본값 |
|---|---|---|
| `level` | 고른 퇴고 수준이다. | 교열 |
| `tastes` | 고른 취향의 이름 목록이다. | 비어 있다. |

- 배포 위치의 기본값은 사용자 영역이다. 이때 고른 내용은 사용자 설정에 적히고, 규칙 파일은 사용자의 규칙 경로에 쓰인다.
- 저장소 영역을 고르면 고른 내용은 `.blas/config.json`에 적히고, 규칙 파일은 저장소의 규칙 경로에 쓰인다.
- seiri의 코드는 처음에 저장소 영역을 고른다. blas는 이 점에서 seiri와 다르다.
- 설정 화면이 처음 고르는 위치는 규칙 파일이 실제로 놓인 곳이다. 놓인 곳이 없을 때만 설정 파일의 유무를 본다. 배포 위치를 옮겨도 이전 위치의 설정 파일은 남기 때문이다.
- 배포 위치를 바꾸면 규칙 파일을 복사하지 않고 옮긴다. 두 영역의 규칙 파일이 함께 실리면 서로 다른 퇴고 수준이 한 세션에 들어올 수 있다.

### 6.5 두지 않는 것

글쓴이의 말투를 담는 문서도, 글쓴이가 쓴 글의 표본도 두지 않는다.

- 지침과 금지는 취향 규칙이 맡는다. 같은 내용을 문서로 또 두면 주인이 둘이 된다.
- 사용자 피드백은 호스트의 `CLAUDE.md`와 기억 기능이 맡는다. blas가 따로 모으면 사본이 둘이 된다.
- 문체를 설명한 글은 힘이 약하다. 조사에서 설명만 준 경우의 일치율은 3%에서 7%였다.
- blas가 겨냥하는 것은 특정인의 말투가 아니라 목적에 맞는 좋은 글이다. 표본이 없어도 좋은 글을 원할 수 있다.
- 표본을 스킬이 불릴 때만 읽게 하려면 Claude Code에만 있는 기능에 기대야 한다. 확인한 내용은 [research/raw/guide-skill-load-time-injection.md](./research/raw/guide-skill-load-time-injection.md)에 있다.

### 6.6 상한

| 대상 | 상한 | 출처 |
|---|---|---|
| 규칙 줄 하나 | 1,000자 미만 | 사용자가 정했다. 지금 가장 긴 줄은 92자다. |
| `SKILL.md` 하나 | 4,096바이트 | seiri의 선례를 따른다. |

**스킬 문서를 나누는 기준**

- 부를 때마다 전부 읽혀야 하는 내용은 `SKILL.md` 하나에 둔다.
- 경우에 따라 읽거나, 어떤 때는 짧게 어떤 때는 자세히 읽어야 하는 내용은 스킬 폴더 안의 다른 문서로 나누고, `SKILL.md`는 작게 둔다.
- `essay`가 쓸 humanizer의 패턴 목록이 나누는 쪽의 예다.

## 7. 흐름

**setup**

1. 사용자가 `setup` 스킬을 부른다.
2. 스킬이 `settings` 도구의 `open`으로 설정 화면을 띄운다.
3. 사용자가 배포 위치와 퇴고 수준을 고른다. 그 수준에서 고를 수 없는 취향은 화면에서 꺼진다.
4. 사용자가 취향을 고르고, 만들어질 규칙 파일을 미리 본다.
5. 사용자가 저장하면 도구가 고른 내용을 설정에 적고 규칙 파일을 다시 쓴 뒤, 요약을 스킬에 돌려준다.

**문서를 쓰거나 퇴고할 때**

1. 규칙 파일은 호스트가 세션에 이미 실어 둔다.
2. 사용자나 모델이 글의 종류에 맞는 스킬을 부른다.
3. 스킬이 그 종류의 형식에 따라 쓰거나 고친다. 고칠 때 얼마나 바꿀지는 규칙 파일에 적힌 퇴고 수준을 따른다.

## 8. 정하지 않은 것

구조에서 정하지 않은 것은 없다.

사용자 영역의 규칙과 다른 규칙을 한 저장소에만 쓰는 경우는 지금 다루지 않는다. 그때는 사용자 영역이 아니라 저장소 영역의 규칙을 써야 한다.

## 9. 확인할 것

- 첫 실험의 기록은 [research/experiment-1.md](./research/experiment-1.md)에 있다. humanizer와의 비교는 더 하지 않는다.
- 모델이 "쓸 때"와 "고칠 때"를 가려 규칙을 적용하는지 재야 한다.
- 스킬 설명만으로 맞는 스킬이 불리는지 재야 한다.
- output style이 켜진 세션에서 퇴고한 글이 output style의 모양을 따라가지 않는지 재야 한다.
- 같은 실험을 Codex에서 돌려야 한다.
- `plugin-compiler.json`은 blas에 필요 없다. 그 파일의 유일한 항목이 훅 실행 방식이다.

## 10. 새 플러그인 등록

1. 플러그인 파일을 갖춘다.
2. 루트 `.claude-plugin/marketplace.json`에 항목을 넣는다.
3. 루트 `package.json`에 작업 공간 별칭을 넣는다.
4. `yarn plugin:adapters`로 생성물을 만든다.
