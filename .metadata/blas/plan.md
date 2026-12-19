# blas 구현 계획

Planning method: seiri:write-plan의 기본 방식 (사용자가 지정한 절차)

> 이 문서는 [blueprint.md](./blueprint.md)가 정한 구조를 코드로 옮기는 순서와 검사를 적는다. 구조를 정한 까닭은 [adr.md](./adr.md)에, 검사 장부는 `.seiri/tasks/blas-plugin/gates.md`에 있다. 앞부분은 한국어로 쓰고, 식별자와 계약과 단계별 절차를 담은 명세는 영어 그대로 둔다. 명세를 받아 구현하는 쪽이 영어 코드와 영어 문서를 쓰기 때문이다.

## 목적과 완료 기준

`plugins/blas`를 새로 만든다. 도구 서버의 도구는 `settings` 하나, 화면은 설정 화면 하나, 스킬은 여섯 개다. 배포하는 규칙 파일은 `blas_writing-policy.md` 하나다.

다음이 모두 참이면 끝난 것이다.

- `plugins/blas`가 빌드되고, 단위 시험과 설정 화면의 브라우저 시험이 통과한다.
- 저장소의 검사(타입 검사, 린트, 형식 검사, 어댑터 검사, 구조 검사)가 통과한다.
- 모든 취향을 켠 규칙 파일과 하나도 켜지 않은 규칙 파일이 블루프린트의 두 예시와 글자 하나까지 같다.

## 진행 방식

| 단계 | 하는 일 | 맡는 쪽 | 잘못을 잡는 곳 |
|---|---|---|---|
| 계획 | 이 문서, 결정 기록, 검사 장부를 쓴다. | 설계 담당 에이전트가 초안을 쓰고 주 세션이 결정을 더한다. | 계획 검토 |
| 계획 검토 | 계획을 저장소의 실제 코드와 대조한다. | 검증 담당 에이전트 | 지적을 계획에 반영한 뒤 구현에 들어간다. |
| 구현 0–5, 7, 8 | 단계마다 문서를 먼저 쓰고 코드를 쓴다. | 실행 담당 에이전트 | 단계별 검사 명령, 그리고 단계가 끝날 때마다 검증 담당 에이전트의 차이 검토 |
| 구현 6 | 목적 스킬 다섯 개의 본문을 쓴다. | 주 세션 | 크기 시험, 머리말 형식 검사 |
| 검증 | 전체 빌드, 전체 시험, 구조 검사를 돌린다. | 주 세션 | 검사 장부가 모두 닫혀야 한다. |
| 검토 요청 | 브랜치 전체 차이를 검토받는다. | 검증 담당 에이전트 | 지적을 받아 고치고 다시 검사한다. |

- 자동으로 확인하는 것은 타입 검사, 단위 시험, 브라우저 시험, 린트, 형식 검사, 어댑터 검사다.
- 사람 눈에 가까운 무거운 검토는 두 번이다. 구현 전에 계획을, 구현 뒤에 브랜치 전체를 본다. 단계 사이에는 그 단계의 차이만 가볍게 본다.
- 단계 하나가 끝나고 검사가 통과하면 커밋한다. 버전은 모든 단계에서 0.0.1이다. 이 저장소에서 버전을 올리는 커밋은 배포를 뜻하고, 그때만 묶음 파일을 커밋하기 때문이다.
- 같은 단계의 수정이 세 번째에 들어가면 멈추고 그 단계를 다시 설계한다.
- 사용자가 해 주어야 하는 일이 하나 있다. `plugins/blas/.mcp.json`은 샌드박스가 읽기와 쓰기를 모두 막는 이름이라 에이전트가 만들 수 없다. 확인해 보니 쓰기가 거부됐다. 사용자가 명세 2.2의 내용으로 이 파일을 만들어야 하며, 이 파일이 없으면 단계 5의 연결 시험과 단계 8의 빌드와 어댑터 검사가 통과하지 못한다. 단계 0에서 4까지와 단계 6, 7은 이 파일 없이 진행한다.

| 단계 | 커밋에 들어가는 것 | 예상 시간 |
|---|---|---|
| 계획 | 계획 문서, 결정 기록, 블루프린트 수정 | 20분 |
| 계획 검토 | 검토 결과를 반영한 계획 수정 | 15분 |
| 0 | 공용 패키지의 설정 범위 함수에 선택 인자 추가 | 10분 |
| 1 | 패키지 뼈대와 저장소 등록 | 15분 |
| 2 | 규칙 줄 원본과 규칙 파일 짜기 | 15분 |
| 3 | 설정 층과 규칙 파일 배포 | 25분 |
| 4 | 도구 서버, `settings` 도구, 설정 화면용 로컬 서버 | 30분 |
| 5 | 설정 화면, 묶음 빌드, 브라우저 시험 | 35분 |
| 6 | 스킬 여섯 개와 크기 시험 | 20분 |
| 7 | 사용 안내 문서와 마켓플레이스 등록 | 10분 |
| 8 | 어댑터 생성물 (빌드 커밋) | 10분 |
| 검증과 검토 | 지적 반영 | 25분 |

## 계획 검토

판정은 `rework-required`였고, 지적을 모두 반영했다. 검증 담당 에이전트가 계획과 검사 장부를 저장소의 코드와 대조했다. 지적을 반영한 부분은 범위를 좁혀 다시 확인했으며, 전체를 다시 검토하지는 않았다.

| 지적 | 반영 |
|---|---|
| `.mcp.json`이 없으면 단계 5의 연결 시험과 단계 8의 빌드, 어댑터 검사가 실패한다. 계획은 작업을 막지 않는다고 적었다. | 사용자가 만들어야 하는 파일로 고쳐 적었고, 그 파일 없이 갈 수 있는 단계를 밝혔다. |
| 단계 2가 시험을 돌리는데 패키지의 시험 설정은 단계 3에서 만든다. | 시험 설정 두 파일을 단계 2로 옮겼다. |
| 단계 4 뒤에 쓴 시험 파일을 타입 검사하는 단계가 없다. | 마지막 검사에 전체 타입 검사와 저장소 스크립트 시험을 더했다. |
| seiri 파일을 그대로 옮기면 blas에 없는 상수와 타입을 가져온다. | 단계 4에 바꿀 이름을 적었다. |
| 도구의 보조 폴더가 자식 모듈을 가져온다. | 도구 본체가 서버 여는 함수를 넘겨주도록 했다. |
| 미리 보기의 차이에 빈 줄이 잘못 나올 수 있다. | 끝의 공백을 떼고 줄을 나누도록 했다. |
| 쓰는 곳이 없는 타입을 진입점이 내보낸다. | 쓰는 곳이 생기는 단계에서만 내보내도록 했다. |
| 한 파일이 함수 둘을 내보낸다. | 파일을 둘로 나눴다. |
| 스킬 본문의 재료와 내용 검사가 적혀 있지 않다. | 재료를 적고, 스킬 설명이 맡는 글을 밝히는지 보는 시험을 더했다. |
| 사용자 영역과 저장소 영역의 규칙 경로가 같을 수 있다. | 두 경로가 같으면 다른 위치를 지우지 않도록 했다. |
| 같은 검사가 두 시험 파일에 있다. | 한 곳에만 두었다. |

핵심 모듈의 검토(단계 3 뒤)에서 나온 지적으로 명세 4.2가 다음과 같이 바뀌었다.

- `applied`는 고른 위치에 본문이 놓였고 다른 위치에 사본이 남지 않았을 때만 참이다. 다른 위치를 지우지 못했는데도 참이 되던 경우를 막는다.
- Codex에서 구역이 다른 파일로 옮겨지는 결과(`relocate`)도 놓인 것으로 본다.
- 상태의 `inSync`는 호스트가 실제로 읽는 파일을 기준으로 한다.
- 계획의 식별값은 다른 위치의 사본까지 덮는다. 미리 보기 뒤에 다른 위치에 사본이 생기면 저장이 거부된다.
- 두 위치가 같은 파일인지는 경로 문자열과 함께 실제 폴더로도 견준다. 심볼릭 링크로 이어진 폴더에서 방금 쓴 파일을 지우는 일을 막는다.

브랜치 전체의 검토(단계 7 뒤)에서 나온 지적으로 다음이 바뀌었다.

- 결과에 `landed`를 더했다. 고른 위치에 본문이 놓였으면 참이다. `applied`는 놓였고 다른 위치에 사본도 남지 않았을 때만 참이다. 다른 위치의 사본을 지우지 못한 저장을 "미리 보기가 바뀌었다"로 잘못 알리던 것을 막는다.
- 설정은 본문이 놓였을 때 적는다. 그래야 설정에 적힌 고름과 고른 위치의 파일이 어긋나지 않는다.
- 저장한 뒤 화면이 가진 층의 고름을 새 값으로 바꾼다. 배포 위치를 오갈 때 저장 전의 값이 다시 나오던 것을 막는다.
- `essay`에서 글쓴이가 준 표본의 문체를 가져오라는 줄을 뺐다. blas는 말투를 흉내 내지 않는다.
- `logic`과 `specification`에서 단계와 요구 사항의 수를 원문과 같게 두라는 말을 뺐다. 얼마나 바꿔도 되는지는 퇴고 수준만 정한다.
- 브라우저 시험이 호스트를 가리는 환경 변수를 모두 가리도록 했다.

실행하며 바꾼 것이 둘 있다. 단계마다 하려던 차이 검토는 두 번으로 묶었다. 핵심 모듈이 끝난 단계 3 뒤와 도구 서버와 화면이 끝난 단계 5 뒤에 하며, 검토가 도는 동안 다음 단계를 진행한다. 그리고 타입 검사는 `node scripts/typecheckAll.mjs`가 아니라 `yarn typecheck`로 돌린다. 샌드박스 안에서는 설치된 플러그인의 폴더에 타입 검사의 캐시 파일을 쓸 수 없어 검사가 실패한다. 저장소 스크립트의 시험도 같은 까닭으로 `yarn node --test`로 돌린다. 그 시험 가운데 하나가 샌드박스가 막는 이름의 파일을 임시 폴더에 만든다.

## 블루프린트와 달라지는 점

계획을 세우며 코드를 읽어 보니 블루프린트와 맞지 않는 곳이 있어, 블루프린트를 함께 고쳤다.

- 설정 화면용 로컬 서버는 `src/mcp/webServer/`가 아니라 `src/mcp/tools/settings/webServer/`에 둔다. seiri가 그렇게 하고, 따로 두면 도구와 서버가 서로를 가져오는 순환이 생긴다.
- `@ogham/session-finalizer`는 쓰지 않는다. seiri도 선언만 하고 쓰지 않는다.
- `plugin-compiler.json`은 두지 않는다. 그 파일의 유일한 항목이 훅 실행 방식이다.
- 사용자 설정의 위치는 호스트마다 다르다. Codex에서는 `~/.codex/plugins/blas/config.json`이다.
- 설정 화면이 처음 고르는 배포 위치는 규칙 파일이 실제로 놓인 곳이다. 놓인 곳이 없을 때만 설정 파일의 유무를 보고, 둘 다 없으면 사용자 영역이다.

# Specification

All paths are under `/Users/Vincent/Workspace/ogham`. The gate ledger at `.seiri/tasks/blas-plugin/gates.md` is the authority for check commands; the commands below repeat it.

## 1. Purpose and done criteria

**Goal:** add `plugins/blas`, a hook-less plugin with one MCP tool (`settings`) and one settings page. It deploys a single composed rule file `blas_writing-policy.md` (user scope by default) and ships six skills.

**Done when all of these hold:**
- `yarn workspace @ogham/blas build` succeeds.
- `yarn workspace @ogham/blas test:run` and `test:e2e` pass (run bare: a package-manager command joined to `echo`, a pipe or `cd` is refused by the sandbox guard).
- `node scripts/typecheckAll.mjs --only=@ogham/blas` and `yarn eslint plugins/blas` pass.
- `yarn plugin:adapters:check` passes.
- A filid structure scan reports no finding under `plugins/blas`.
- Composed output for "all on" and "none" equals the two blocks in blueprint section 4.1 byte for byte, plus one trailing LF.

## 2. Findings that constrain the plan

### 2.1 Shared packages (brief item 2)

| Question | Answer | Evidence |
|---|---|---|
| Can document content be supplied in memory? | Yes. `ManagedRuleDocument.content` is `string \| null`; no template path is involved. | `shared/agent-artifacts/src/types/rules.ts:12-15` |
| Request shape | `{ documents, desired: ReadonlySet<string>, replaceDrift: ReadonlySet<string> }`. Putting the id in `replaceDrift` turns drift into `update`. | `types/rules.ts:17-21`, `rules/planning/decideRuleAction.ts` |
| Plan revision | The engine returns `plan.revisions[]` (sha256 over the target path bytes). seiri hashes request plus revisions into one string. | `transactions/planning/createRevision.ts`, `plugins/seiri/src/core/ruleDocs/utils/createRulePlanRevision.ts` |
| Stale plan | `apply` re-reads under a lock and reports `conflict`. | `transactions/apply/applyFilePlan.ts:20-26` |
| Lock files | `<rules dir>/.ogham-agent-rules` (Claude), `<root>/.ogham-agent-instructions` (Codex). | `targets/maps/resolveUserRuleTarget.ts`, `resolveCodexSectionTarget.ts` |
| Claude target | Directory: `<repo>/.claude/rules/` or `<hostStateRoot>/rules/`. `inSync` compares raw file bytes with `content`. | `rules/status/inspectDirectoryRuleDocuments.ts:13-20` |
| Codex target | Section in the effective `AGENTS.override.md` or `AGENTS.md`, markers `<!-- BLAS:START:blas_writing-policy.md -->`. `inSync` compares against `content.trim()`. | `rules/helpers/locateSectionRuleDocument.ts:27`, `rules/status/inspectSectionRuleDocuments.ts:22` |
| Orphans | Any other `blas_*.md` in the rules directory is planned for removal as an owned orphan. | `rules/planning/listOwnedRuleOrphans.ts` |
| Initial scope | `resolveInitialConfigScope`: project exists gives project, else user exists gives user, else project. | `shared/cross-platform/src/configScope/layers/utils/resolveInitialConfigScope.ts:8-9` |
| User config path | `pluginCache('blas')/config.json` = `<stateRoot of the running host>/plugins/blas/config.json`. | `paths/state/pluginCache.ts`, `stateRoot.ts` |
| `@ogham/session-finalizer` | No consumer. seiri declares it in `package.json` but imports it nowhere under `src/` or `scripts/`; deilen does not declare it. Only cennad, maencof and filid call `registerShutdownFinalizer`. **Leave it out.** | grep over `plugins/*/src` |

**Starting on user scope:** Stage 0 adds an optional second parameter to the shared function, `resolveInitialConfigScope(layers, fresh: ConfigScope = "project")`, and blas calls it with `'user'`. The eight existing call sites in seven plugins are unchanged. The function is not forked.

### 2.2 Registration (brief item 4)

| File | Edit for blas |
|---|---|
| `package.json` (root) | Add `"blas": "yarn workspace @ogham/blas",` after `"atlassian"`. Then run `yarn install` and commit `yarn.lock`; CI uses `yarn install --immutable`. |
| `scripts/typecheckAll.mjs` | Add `"@ogham/blas",` to `CONSUMERS`. No `PROVIDERS` change. `scripts/buildAll.mjs` needs no edit. |
| `vitest.config.ts` (root) | Add `"./plugins/blas",` after `"./plugins/atlassian"`. `scripts/ciPlan/readWorkspace.mjs` derives `hasTests` from this list. |
| `.claude-plugin/marketplace.json` | Add `{ "name": "blas", "source": "./plugins/blas", "category": "productivity", "tags": ["writing", "revision", "rules"] }` after atlassian. |
| `.filid/config.json` | Add `"**/plugins/blas/templates"` to `rules.module-entry-point.exempt`. `plugins/seiri/templates` is exempt for the same reason: it has documents but no module entry. |
| `.prettierignore` (root) | No edit. `plugins/*/templates/rules/` already matches. |
| `.gitattributes` | No edit. Line 1 `* text=auto eol=lf` covers the templates; the seiri and filid lines exist for byte hashing, which blas does not do. |
| `eslint.config.mjs` | No edit. Its ignores already cover `scripts/`, `bridge/`, `public/`, `*.config.*`; the page script sits under a `scripts/` directory and is ignored. |
| `.github/workflows/ci.yml` | No edit. Generic filters cover `.ts`, `.mjs`, `plugin.json`, `.mcp.json`, `skills/**`, `.codex-plugin/**`. The `plugins/<name>/**` entries and `HOOK_PLUGINS` in `scripts/__tests__/ciCommittedArtifacts.test.mjs` are hook plugins only. |
| `tools/plugin-compiler` | No `plugin-compiler.json`. Its only key is `codexHookRuntime` (`src/facts/read/readPluginFacts.ts:44-49`). This answers blueprint section 9. |
| `scripts/injectVersion.mjs` | No edit. It runs from the package directory and writes `src/version.ts`, `.claude-plugin/plugin.json` and existing adapter manifests. `.claude-plugin/plugin.json` must exist or it exits 1. |
| `README.md`, `README-ko_kr.md` (root) | No edit. seiri has no entry in either catalog and the text says "eight listed below". See section 6. |
| `shared/cross-platform/DETAIL.md` | Docs edit in Stage 5: the settings-page contract says "7곳" and lists consumers by shape. |

**Generated by `yarn plugin:adapters` for blas:**
- `plugins/blas/plugin.json` and `plugins/blas/.codex-plugin/plugin.json` (same bytes).
- `plugins/blas/mcp_config.json`.
- `plugins/blas/.codex-plugin/skills/**`: a full copy of all six skills, emitted because `setup` carries the MCP marker (`src/adapters/builders/buildCodexSkills.ts:57-74`).
- `.agents/plugins/marketplace.json` at the root.
- No `hooks.json`.

`plugin:adapters:check` fails on any `stale` or `missing` file for every directory that holds `.claude-plugin/plugin.json`.

**`.mcp.json` shape is inferred, not read** (the file is deny-read here). Sources: `plugins/seiri/mcp_config.json`, `relativizePluginRootPath.ts`, and the fixture in `buildPortableMcpServer.test.ts`.

```json
{ "mcpServers": { "tools": { "command": "node", "args": ["${CLAUDE_PLUGIN_ROOT}/bridge/mcp-server.cjs"] } } }
```

### 2.3 Committed generated files (brief item 5)

- **Rule:** `AGENTS.md:4`. Adapters are regenerated when their sources change and committed in their own build commit. `bridge/` and `public/` are committed only with a version bump.
- **CI for blas:** only `yarn plugin:adapters:check` (last step of the `adapters` job) looks at blas generated files. The bundle comparison loops over the five hook plugins only (`ci.yml` step "Version-bumped hook plugins ship fresh runtime bundles").
- **CI tests:** `build-test` runs `buildAll.mjs` before `vitest`, so a test that spawns `bridge/mcp-server.cjs` passes without a committed bundle.
- **Stages 1 to 7:** commit sources only. Never stage `plugins/blas/{bridge,public,dist,plugin.json,mcp_config.json,.codex-plugin}` or `.agents/`.
- **Stage 8:** the build commit. It contains only the adapter files listed in 2.2.
- **`bridge/` and `public/`:** never committed at 0.0.1. They belong to Vincent's 0.1.0 commit.
- **Consequence:** `plugin:adapters:check` is red locally from Stage 1 until Stage 8. That is expected; no earlier stage gates on it.

### 2.4 Where the blueprint and the code disagree

1. **Web server placement.** Blueprint section 3 puts it at `src/mcp/webServer/`; seiri has `src/mcp/tools/settings/webServer/`. As a sibling of `tools/` it would import the settings tool's body and state types while the tool imports it, which is a cycle. The plan nests it under the settings tool, as seiri does.
2. **Section 5.3 lists `registerShutdownFinalizer`.** It has no consumer (2.1). Omitted.
3. **Section 5.3 lists helpers with no direct call site in blas.** `writeFileAtomicallySync`, `ensureDirectorySync`, `removeFileIfExistsSync`, `withFileLockSync`, `readConfigLayers`, `mergeConfigLayers`, `pluginCache`, `hostStateRoot`, `tryProjectRoot` are reached through `writeConfigLayer`, `buildConfigScopeState`, `resolveConfigLayers` and agent-artifacts. blas does not import them.
4. **Section 6.1 fixes the user config at `~/.claude/plugins/blas/config.json`.** On Codex the same call yields `~/.codex/plugins/blas/config.json`. Each host keeps its own user selection, which matches each host keeping its own rule channel.
5. **"587자" and "312자" exclude the final newline.** I measured both blocks at exactly 587 and 312 characters. The deployed Claude file is that text plus one LF, because the directory channel compares raw bytes.
6. **Section 5.1 says the tool behaves like seiri's.** Two differences are required by sections 5.1 and 6.4:
   - Headless `sync` writes the config; seiri's `syncRuleDocs.ts` never does.
   - `revision` is mandatory for `sync`; seiri treats it as optional.
7. **Two config layers, one deployed file.** After a move from project to user, `.blas/config.json` stays behind. Config presence alone would open the next session on Project and propose moving back. The plan therefore lets the deployed rule file decide the opening scope (4.6), and `status` reports both layers.

## 3. Final tree

`F` = fractal (`INTENT.md` plus entry point), `O` = organ, `V` = verification organ.

```
plugins/blas/                         F  entry: package.json exports
├── INTENT.md DETAIL.md               root contract (mirrors seiri root docs, far smaller)
├── README.md README-ko_kr.md         usage (headings mirror seiri README)
├── package.json                      see Stage 1
├── tsconfig.json tsconfig.build.json verbatim seiri
├── vitest.config.ts vitest.setup.ts  seiri minus benchmark block; tmp CLAUDE_CONFIG_DIR prefix 'blas-state-'
├── playwright.config.ts              verbatim seiri
├── .gitignore .prettierrc            verbatim seiri
├── .prettierignore                   bridge/ public/ dist/ node_modules/
├── .claude-plugin/plugin.json        source manifest
├── .mcp.json                         see 2.2
├── templates/                        F  exempt from module entry (2.2)
│   ├── INTENT.md DETAIL.md
│   └── rules/                        O  manifest.json + 14 one-line .md
├── skills/{essay,changelog,persuasion,logic,specification,setup}/SKILL.md   (excluded from filid scan)
├── scripts/build-mcp-server.mjs      seiri, comment reworded
├── scripts/build-settings-html.mjs   seiri, placeholder __BLAS_STATE__
├── e2e/settings.spec.ts              V
└── src/                              F
    ├── INTENT.md DETAIL.md index.ts version.ts
    ├── constants/                    O  plugin.ts files.ts http.ts toolNames.ts budgets.ts levels.ts policy.ts
    ├── types/                        O  config.ts manifest.ts policy.ts
    ├── __tests__/                    V  size.test.ts wiring.test.ts
    ├── core/                         F  INTENT.md index.ts
    │   ├── utils/findRepoRoot.ts     O  verbatim seiri core/utils/findRepoRoot.ts
    │   ├── config/                   F  INTENT.md index.ts
    │   │   ├── utils/configLayers.ts          seiri configLayers.ts ('blas', '.blas')
    │   │   ├── loaders/loadConfigScope.ts     new
    │   │   ├── loaders/writeConfig.ts         seiri writeConfig.ts without ensureSeiriDir
    │   │   └── __tests__/configScope.test.ts
    │   └── ruleFile/                 F  INTENT.md DETAIL.md index.ts
    │       ├── loaders/loadManifest.ts        new (zod-validated)
    │       ├── loaders/loadRuleTexts.ts       new
    │       ├── loaders/loadPolicySource.ts    new
    │       ├── compose/resolveSelection.ts    new
    │       ├── compose/requireSelection.ts    new
    │       ├── compose/composePolicy.ts       new
    │       ├── utils/resolveArtifactHost.ts   seiri resolveSeiriArtifactHost.ts
    │       ├── utils/resolveRuleTarget.ts     seiri resolveSeiriRuleTarget.ts + resolveSeiriProjectRuleTarget.ts merged
    │       ├── utils/createRuleManager.ts     seiri createSeiriRuleManager.ts (owner 'blas')
    │       ├── utils/createPolicyRequest.ts   new
    │       ├── utils/createPlanRevision.ts    verbatim seiri createRulePlanRevision.ts
    │       ├── utils/readDeployedPolicy.ts    new
    │       ├── utils/inspectOtherScope.ts     seiri inspectOtherScopeRules.ts, single document
    │       ├── utils/retireOtherScope.ts      seiri retireOtherScopeRules.ts, single document
    │       ├── status/getPolicyStatus.ts      new
    │       ├── sync/planPolicy.ts             seiri planRuleDocs.ts
    │       ├── sync/applyPolicy.ts            seiri applyRuleDocs.ts
    │       └── __tests__/composePolicy.test.ts policyDeploy.test.ts
    └── mcp/                          F  INTENT.md index.ts
        ├── server/                   F  INTENT.md index.ts
        │   ├── lifecycle/createServer.ts      seiri, one tool
        │   ├── lifecycle/startServer.ts       seiri without bootSweep
        │   └── serialization/toolResult.ts toolError.ts wrapHandler.ts   seiri, one function per file
        ├── serverEntry/              F  INTENT.md index.ts(export {}) serverEntry.ts   verbatim seiri
        ├── tools/                    F  INTENT.md index.ts
        │   └── settings/             F  INTENT.md DETAIL.md index.ts settings.ts
        │       ├── types/settingsTypes.ts settingsContract.ts
        │       ├── utils/loadSettingsHtml.ts          verbatim seiri
        │       ├── utils/buildSettingsOptions.ts      new
        │       ├── utils/buildSettingsState.ts        new
        │       ├── utils/planSave.ts persistSave.ts   seiri, without selectedIds
        │       ├── handlers/openSettingsPage.ts       seiri
        │       ├── handlers/runHeadlessAction.ts      seiri syncRuleDocs.ts
        │       ├── __tests__/settings.test.ts
        │       └── webServer/        F  INTENT.md index.ts webServer.ts
        │           ├── routing/routes.ts routeContext.ts
        │           ├── handlers/handleGetRoot.ts handlePlan.ts handleSave.ts handleClose.ts readSaveBody.ts
        │           └── __tests__/webServer.test.ts
        └── pages/                    F  INTENT.md index.ts(export {})
            └── settings/             F  INTENT.md DETAIL.md index.ts(export {}) index.html
                ├── styles/styles.css scripts/app.js
                └── __tests__/settingsPage.test.ts
```

**Documents:** every `INTENT.md` is at most 50 lines with `Purpose`, `Conventions`, `Boundaries` (`Always do`, `Ask first`, `Never do`), per `.claude/rules/filid_module-documents.md` section 3. Default language: `INTENT.md` in English, `DETAIL.md` body in Korean with English headings (see section 6).

**What each document must say** (things the code cannot show):
- `src/INTENT.md`: `version.ts` is generated. `src/DETAIL.md` carries the same `version.ts` boundary exemption as `plugins/seiri/src/DETAIL.md`.
- `serverEntry/INTENT.md`: the entry is `serverEntry.ts`, not `index.ts`.
- `core/config/INTENT.md`: a fresh setup starts on `user`, unlike every other plugin, and why.
- `core/ruleFile/DETAIL.md`: composition order, always-replace, write-then-retire order, the `applied` definition, acceptance groups `AC-composition` and `AC-deployment`.
- `templates/DETAIL.md`: manifest array order is the deploy order; each file holds one line under 1,000 characters.
- `pages/settings/DETAIL.md`: the page never composes or merges; a disabled taste is removed from the selection.
- `src/DETAIL.md`: groups `AC-standing-size` and `AC-boundary-wiring`.

**Test markers:** a fractal with two test files binds each to a group with a `// filid:contract <group-id>` line, as in `plugins/seiri/src/core/gates/__tests__/matchExpect.test.ts:5`. Each test file stays at 15 cases or fewer.

**Deliberate omissions** (seiri has them, blas has no consumer): `hooks/`, `libs/`, `plugin-compiler.json`, `sync-rule-hashes`, `build-hooks`, `bootSweep`, `ensureSeiriDir`, `resolveRulesDir`, `mapRuleSyncResult`, `selectedIds`, `loadConfig`, `createDefaultConfig`, bench and coverage scripts, `@vitest/coverage-v8`.

## 4. Contracts

### 4.1 Constants and types

```ts
// src/constants/levels.ts
export const LEVELS = ['proofread', 'copyedit', 'line-edit', 'rewrite'] as const; // ascending rank = index
export const DEFAULT_LEVEL = 'copyedit';
export const LEVEL_KEY_PREFIX = 'level-';            // manifest key of a level line = prefix + level
// src/constants/policy.ts
export const POLICY_ID = 'blas_writing-policy';
export const POLICY_FILENAME = 'blas_writing-policy.md';
export const RULE_LINE_MAX_CHARS = 1000;             // exclusive
export const SCOPE_ORDER = ['both', 'write', 'revise'] as const;
export const SCOPE_HEADERS = {
  both: 'When writing or revising a document:',
  write: 'When writing a document:',
  revise: 'When revising a document:',
} as const;
// src/constants/http.ts: seiri's file + STATE_PLACEHOLDER = '__BLAS_STATE__',
//   SETTINGS_SERVER_IDLE_MS = 300_000, DEFAULT_WAIT_SECONDS = 300, MAX_WAIT_SECONDS = 600
// src/constants/plugin.ts: PLUGIN_NAME = 'blas'; LOG_PREFIX = '[blas]'
// src/constants/files.ts: CONFIG_DIR='.blas', CONFIG_FILE='config.json', TEMPLATES_DIR='templates',
//   RULES_DIR='rules', MANIFEST_FILE='manifest.json', GIT_DIR='.git', PUBLIC_DIR='public', SETTINGS_HTML='settings.html'
// src/constants/toolNames.ts: ToolName = { SETTINGS: 'settings' }
// src/constants/budgets.ts: SKILL_MAX_BYTES = 4096;
//   SHIPPED_SKILLS = ['changelog','essay','logic','persuasion','setup','specification']

// src/types/config.ts
export type Level = (typeof LEVELS)[number];
export interface BlasConfig { level: Level; tastes: string[] }   // tastes in manifest order, no duplicates
// src/types/manifest.ts
export type RuleLineKind = 'basic' | 'level' | 'taste';
export type RuleLineScope = (typeof SCOPE_ORDER)[number];
export interface RuleLine { key: string; kind: RuleLineKind; scope: RuleLineScope;
  title: string; description: string; grounding: string; minLevel?: Level }
export interface RuleManifest { version: string; lines: RuleLine[] }
export interface PolicySource { manifest: RuleManifest; texts: ReadonlyMap<string, string> }
// src/types/policy.ts   (ConfigScope from @ogham/cross-platform; Artifact* from @ogham/agent-artifacts)
export interface PolicyLayerStatus { target: string | null; deployed: boolean; inSync: boolean; deployedText: string | null }
export interface PolicyScopeReport { scope: ConfigScope; target: string; removed: boolean;
  partialFailures?: readonly ArtifactPartialFailure[] }
export interface PolicySyncResult { landed: boolean; applied: boolean; outcomes: readonly ArtifactOutcome[];
  composed: string; deployed: string | null; target: string | null; revision?: string;
  otherScope?: PolicyScopeReport; partialFailures?: readonly ArtifactPartialFailure[] }
```

Every declaration carries a TSDoc comment (`.claude/rules/seiri_code-comments.md` sections 3 and 4). No `as` cast appears anywhere: `writeConfig` passes the literal `{ level: config.level, tastes: [...config.tastes] }`, which is assignable to `Record<string, unknown>`.

### 4.2 `core/ruleFile`

Entry exports: `loadPolicySource`, `resolveSelection`, `composePolicy`, `getPolicyStatus`, `planPolicy`, `applyPolicy`.

```ts
loadManifest(pluginRoot: string): RuleManifest
loadRuleTexts(pluginRoot: string, manifest: RuleManifest): ReadonlyMap<string, string>
loadPolicySource(pluginRoot: string): PolicySource
resolveSelection(manifest: RuleManifest, raw: Readonly<Record<string, unknown>>): { config: BlasConfig; warnings: string[] }
requireSelection(manifest: RuleManifest, config: BlasConfig): BlasConfig
composePolicy(source: PolicySource, config: BlasConfig): string
getPolicyStatus(projectRoot: string, scope: ConfigScope, composed: string): PolicyLayerStatus
planPolicy(projectRoot: string, source: PolicySource, scope: ConfigScope, config: BlasConfig): PolicySyncResult
applyPolicy(projectRoot: string, source: PolicySource, scope: ConfigScope, config: BlasConfig, revision: string | null): PolicySyncResult
```

**`loadManifest`** reads `<pluginRoot>/templates/rules/manifest.json` with `readUtf8FileIfExistsSync` and validates it with a zod schema. It throws `Error` naming the path when:
- the file is missing or not JSON;
- the shape is wrong;
- a key is duplicated;
- a `LEVELS` member has no line `level-<level>` with `kind: 'level'`, `scope: 'revise'`;
- a `kind: 'level'` key lies outside that set;
- `minLevel` appears on a non-taste line.

**`loadRuleTexts`** reads `templates/rules/<key>.md` through `resolveContainedPath` for each line and stores `text.trimEnd()`. It throws when a file is missing, the text is empty, contains `\n` or `\r`, or its length is at least `RULE_LINE_MAX_CHARS`.

**`resolveSelection`** never throws.
- `level`: `raw.level` when it is a member of `LEVELS`; otherwise `DEFAULT_LEVEL`. It warns `unknown level "<v>"; using copyedit` only when `raw.level` is defined.
- `tastes`: `raw.tastes` when it is an array, otherwise `[]`, with a warning when defined and not an array.
- An entry that is not a string naming a `kind: 'taste'` line is dropped with `unknown taste "<v>" ignored`.
- A taste whose `minLevel` rank exceeds the level rank is dropped with `taste "<key>" is not available at level "<level>" (needs "<minLevel>" or higher)`.
- The result is ordered by manifest order with duplicates removed.

**`requireSelection`** runs `resolveSelection` on `{ level, tastes }` and throws `Error('selection cannot be deployed: ' + warnings.join('; '))` when any warning exists. `planPolicy` and `applyPolicy` call it first, so every write passes it.

**`composePolicy`** is pure.
- For each scope in `SCOPE_ORDER`, take the manifest lines of that scope, in manifest order, that are selected.
- Selected means: `basic` always; `level` when `key === LEVEL_KEY_PREFIX + config.level`; `taste` when `config.tastes` includes the key.
- A non-empty group emits `SCOPE_HEADERS[scope]` then `- <text>` per line.
- Join everything with `\n` and append one `\n`.

**`getPolicyStatus`**
- Build the document `{ id: POLICY_ID, filename: POLICY_FILENAME, content: composed }`.
- `target = resolveRuleTarget(projectRoot, scope)`. When it is null, return `{ target: null, deployed: false, inSync: false, deployedText: null }`.
- Otherwise take the single result of `inspectRuleDocumentStatus({ owner: PLUGIN_NAME, target }, [document])` and return `{ target: inspection.target, deployed, inSync, deployedText: readDeployedPolicy(target, inspection.target) }`.

**`readDeployedPolicy(target, path)`**
- Directory target: `readUtf8FileIfExistsSync(path)`.
- Section target: `readSection(source, sectionMarkers(PLUGIN_NAME.toUpperCase(), POLICY_FILENAME))` on the file at `path`, or null when the file is absent.

**`planPolicy`**
1. `composed = composePolicy(source, requireSelection(...))`.
2. `manager = createRuleManager(projectRoot, scope)`. When null, return `{ landed: false, applied: false, outcomes: [{ id: POLICY_ID, action: 'unsupported', target: '', reason: 'runtime host is unsupported for rule document deployment' }], composed, deployed: null, target: null }`.
3. `plan = manager.plan(createPolicyRequest(composed))`, where `desired` and `replaceDrift` both hold `POLICY_ID`.
4. Return `{ landed: false, applied: false, outcomes: plan.outcomes, composed, deployed, target, revision: createPlanRevision(plan) }`, plus `otherScope` when `inspectOtherScope` is not null. `deployed` and `target` come from `getPolicyStatus`.

**`applyPolicy`** runs steps 1 to 3 of `planPolicy`, then:
1. When `revision !== createPlanRevision(plan)`, return `landed: false` and `applied: false` with every plan outcome rewritten to `action: 'conflict'`, `reason: 'preview is stale; refresh before saving'`, plus the fresh revision. A null revision always lands here.
2. `applied = manager.apply(plan)`.
3. `landed` = no `partialFailures`, and the outcome whose `id === POLICY_ID` has action `copy`, `update`, `unchanged` or `relocate`.
4. When not landed, return `landed: false` and `applied: false` with the outcomes and `partialFailures`. The other scope is not touched.
5. When landed, call `retireOtherScope(projectRoot, scope)`. Return `landed: true`, and `applied` true only when no copy remains at the other scope (none was found, or it was removed without a partial failure), with `otherScope` and the revision of a fresh plan.

The new location is written first and the other scope retired second, as in seiri `applyRuleDocs.ts:83-88`.

**`inspectOtherScope` and `retireOtherScope`**
- `inspectOtherScope` returns null when the other scope has no target or holds no deployed policy.
- `retireOtherScope` plans `{ documents: [document with content null], desired: empty, replaceDrift: empty }` on the other scope's manager and applies it.
- `removed` is true when an outcome for `POLICY_ID` has action `remove`.
- Both return null when the two scopes resolve to the same target path (`samePath` from `@ogham/cross-platform`), for example a repository root that is also the directory holding the host state folder. Retiring there would delete the file just written.

**`resolveRuleTarget`**
- Host: `resolveArtifactHost()` maps `claude` and `agy` to `'claude'`, `codex` to `'codex'`, anything else to null.
- `user`: `resolveUserRuleTarget({ host })`.
- `project`: `resolveProjectRuleTarget({ host, projectRoot: findRepoRoot(projectRoot) })`.

### 4.3 `core/config`

Entry exports: `loadConfigScope`, `writeConfig`.

```ts
interface ConfigScopeSnapshot {            // defined in loaders/loadConfigScope.ts
  paths: ConfigLayerPaths;
  exists: { user: boolean; project: boolean };
  configByScope: { user: BlasConfig; project: BlasConfig };
  initialScope: ConfigScope;
  warnings: string[];
}
loadConfigScope(projectRoot: string, manifest: RuleManifest): ConfigScopeSnapshot
writeConfig(projectRoot: string, scope: ConfigScope, config: BlasConfig): string
```

**`loadConfigScope`**
- `state = buildConfigScopeState(configLayers(projectRoot))`.
- `user = resolveSelection(manifest, state.layers.user ?? {})`.
- `project = resolveSelection(manifest, state.effective)`. This is the shared contract's rule: the Project view is the project layer merged over the user layer.
- `initialScope = resolveInitialConfigScope(state.layers, 'user')`.
- `warnings` = `state.warnings`, then the user warnings prefixed `user: `, then the project warnings prefixed `project: ` only when `state.layers.project !== null`.
- Never throws.

**`writeConfig`** calls `writeConfigLayer(configLayers(projectRoot), scope, { level, tastes })`. It creates `.blas/` with no `.gitignore`.

**Dependency direction:** `core/config` imports `core/ruleFile` through its `index.ts`. `ruleFile` imports nothing from `config`.

### 4.4 Tool `settings`

Input schema in `createServer.ts` (flat object, as seiri):

```ts
interface SettingsInput {
  action: 'open' | 'status' | 'manifest' | 'plan' | 'sync';
  project_root?: string;            // PROJECT_ROOT_ARG_DESCRIPTION from @ogham/cross-platform
  wait_seconds?: number;            // open; clamp to [1, 600], default 300
  scope?: ConfigScope | null;       // plan, sync: required
  level?: Level | null;             // plan, sync: required
  tastes?: string[] | null;         // plan, sync: required ([] selects none)
  revision?: string | null;         // sync: required
}
type SettingsOutput =
  | { action: 'open'; status: 'saved' | 'closed' | 'pending'; url: string; summary?: SaveSummary; message: string }
  | { action: 'status'; scope: ConfigScope; layers: { user: LayerReport; project: LayerReport }; warnings: string[] }
  | { action: 'manifest'; manifest: RuleManifest }
  | { action: 'plan' | 'sync'; scope: ConfigScope; config: BlasConfig; configWritten: boolean; result: PolicySyncResult };
interface LayerReport { config: BlasConfig; configPath: string | null; configExists: boolean;
  target: string | null; deployed: boolean; inSync: boolean }
interface SaveSummary { scope: ConfigScope; config: BlasConfig; configWritten: boolean; policy: PolicySyncResult }
```

**`runHeadlessAction`**
- `root = projectRoot(input.project_root)`.
- `plugin = pluginRoot()`. When null, throw `Cannot locate the blas plugin directory, so the rule lines it ships are unreachable.`
- `manifest`: return `source.manifest`.
- `status`: return `buildSettingsState(root, source)` narrowed to `scope` (its `initialScope`), `layers`, `warnings`.
- `plan` and `sync`: throw `scope, level and tastes are required for action "<action>"` when any is null or undefined.
- `sync` without a string `revision`: throw `revision from a plan is required for action "sync"`.
- `plan` returns `planPolicy(...)` with `configWritten: false`.
- `sync` runs `persistSave`, the same function the browser save uses.

**`persistSave(root, source, body)`**: `policy = applyPolicy(root, source, body.scope, body.config, body.revision ?? null)`. When `policy.landed`, call `writeConfig` and set `configWritten: true`. Otherwise `configWritten: false`.

**Tool description:** `Unified blas settings surface. action: open opens the browser page and waits for saved | closed | pending; prefer open when a browser is available. status, manifest, plan and sync are the headless fallback. plan previews the rule file sync would write; sync requires the revision plan returned.`

### 4.5 Web routes

Same four routes as seiri `constants/http.ts`, same guard order through `inspectRequest`.

```ts
// types/settingsTypes.ts
export const SaveBodySchema = z.object({
  scope: z.enum(['user', 'project']),
  config: z.object({ level: z.enum(LEVELS), tastes: z.array(z.string()) }),
  revision: z.string().nullable().optional(),
});
export type SettleEvent = { kind: 'saved'; summary: SaveSummary } | { kind: 'closed' } | { kind: 'pending' };
```

| Route | Body | 200 response | Failure |
|---|---|---|---|
| `GET /?token=` | none | HTML with the state slot replaced via `escapeJsonForHtml` | 401 without the token |
| `POST /plan` | `SaveBody` | `{ success: true, policy: PolicySyncResult }` | 400 schema; 500 `{ success: false, message }` when `requireSelection` throws |
| `POST /save` | `SaveBody` | `{ success: true, message: 'Saved' \| 'Other scope not retired' \| 'Preview changed', policy }`; not landed answers `Preview changed`, landed but not applied answers `Other scope not retired`, and only `policy.applied` settles `saved` | 400 schema; 500 with `Failed to save settings: …` |
| `POST /close` | `{}` | `{ success: true, message: 'Closing' }`; settles `closed` | none |

### 4.6 Page state

Injected as `window.__BLAS_STATE__ = '__BLAS_STATE__'`.

```ts
interface SettingsPageState {
  projectRoot: string;
  initialScope: ConfigScope;
  layers: { user: LayerReport; project: LayerReport };
  options: {
    levels: { value: Level; title: string; description: string }[];                       // LEVELS order
    tastes: { key: string; title: string; description: string; minLevel: Level | null }[]; // manifest order
  };
  warnings: string[];
}
```

`buildSettingsState(root, source)`:
- `snapshot = loadConfigScope(root, source.manifest)`.
- For each scope, `LayerReport` = `{ config: snapshot.configByScope[scope], configPath: snapshot.paths[scope], configExists: snapshot.exists[scope] }` plus `target`, `deployed`, `inSync` from `getPolicyStatus(root, scope, composePolicy(source, config))`.
- `initialScope`: the scope whose `LayerReport.deployed` is true (`project` when both are deployed); when neither is deployed, `snapshot.initialScope`. The deployed file is the fact; a config file left behind by a scope move is not.
- `options` from `buildSettingsOptions(source.manifest)`.

**DOM contract** (page and e2e share it):
- `#config_scope`: radiogroup with `input[name="config_scope"][value="user"|"project"]` and `.scope-option` labels, as seiri.
- `#scope_hint`: holds `.scope-hint__meaning` and `.scope-hint__path`. The path is `layers[scope].target`, or `unsupported host rule channel` when null.
- `#project-root`.
- `#levels`: radiogroup with `input[name="level"][value]`.
- `#tastes`: one `.taste` row per option with `input#taste-<key>` and `.taste-reason`.
- `#preview-file`: `<pre>` holding `policy.composed`.
- `#preview-diff`: `.diff-row[data-action="add"|"remove"]`.
- `#preview-move`.
- `#save`, `#save-close`, `#close`, `#status`.

## 5. Stages

One commit per stage. In each stage write the documents first, then the code. Every code file carries full TSDoc on its declarations.

### Stage 0: shared initial-scope parameter

**Purpose:** let a settings server choose the scope a fresh setup opens on, without a second decision function.

**Edits, documents first:**
- `shared/cross-platform/src/configScope/layers/DETAIL.md`: in the first Requirements bullet and the `resolveInitialConfigScope` API bullet, state that the both-absent result is the optional second argument, default `project`.
- `shared/cross-platform/src/configScope/DETAIL.md`: same clause in the first API Contracts bullet.
- `shared/cross-platform/src/configScope/layers/utils/resolveInitialConfigScope.ts`: signature `(layers, fresh: ConfigScope = "project")`; the last line returns `fresh` instead of the literal; update the doc comment.
- `shared/cross-platform/src/configScope/layers/__tests__/resolveInitialConfigScope.test.ts`: add two cases.
  - Both null with `fresh: "user"` gives `user`.
  - `{ user: null, project: {} }` with `fresh: "user"` gives `project`.

**Commit:** those four files.

**Gates:**
- CHECK: `yarn workspace @ogham/cross-platform test:run src/configScope && yarn node -e "console.log('CP_SCOPE_OK')"` / EXPECT: `CP_SCOPE_OK`
- CHECK: `yarn typecheck --only=@ogham/cross-platform,@ogham/seiri && yarn node -e "console.log('CP_TYPECHECK_OK')"` / EXPECT: `CP_TYPECHECK_OK`

### Stage 1: package scaffold and registration

**Purpose:** a workspace that typechecks and is known to the repository tooling.

**Create:**
- `plugins/blas/INTENT.md`, `DETAIL.md`, `src/INTENT.md`, `src/DETAIL.md`.
- `package.json`, `tsconfig.json`, `tsconfig.build.json`, `.gitignore`, `.prettierrc`, `.prettierignore`.
- `.claude-plugin/plugin.json`, `.mcp.json`.
- `src/version.ts` with the generated header from `scripts/injectVersion.mjs` and `VERSION = '0.0.1'`.
- `src/constants/*` and `src/types/*` from 4.1.
- `src/index.ts` exporting `VERSION` only. An export needs a consumer; Stage 5 adds `handleSettings` and its input and output types for the end-to-end test.

**`package.json`:**
- Identity as seiri, with name `@ogham/blas`, version `0.0.1`, description `Revise documents for their purpose: deployed writing basics and tastes, plus purpose skills`.
- Author `{ "name": "Vincent K. Kelvin", "email": <same as seiri> }`.
- `files`: `["dist","bridge","skills","templates","public",".claude-plugin",".mcp.json","plugin.json",".codex-plugin/","mcp_config.json","README.md"]`.
- `dependencies`: `@modelcontextprotocol/sdk ~1.22.0`, `zod ^3.23.8`.
- `devDependencies`: `@ogham/agent-artifacts`, `@ogham/cross-platform`, `@ogham/http-kit` (all `workspace:^`), `@playwright/test ^1.61.0`, `@types/node ^20.11.0`, `esbuild ^0.24.0`, `typescript ^5.7.2`, `vitest ^4.1.10`.

```json
"scripts": {
  "build": "yarn clean && yarn version:sync && yarn build:pages && yarn build:compile && yarn build:mcp && yarn build:compile-plugin",
  "build:compile": "tsc -p tsconfig.build.json",
  "build:compile-plugin": "node --import tsx ../../tools/plugin-compiler/src/main.ts sync .",
  "build:mcp": "node scripts/build-mcp-server.mjs",
  "build:pages": "node scripts/build-settings-html.mjs",
  "build:plugin": "yarn build:pages && yarn build:mcp",
  "clean": "rm -rf bridge",
  "dev": "tsc --watch",
  "format": "prettier --write \"src/**/*.ts\" \"*.{json,mjs,md}\"",
  "test": "vitest",
  "test:e2e": "node scripts/build-settings-html.mjs && playwright test",
  "test:run": "vitest run",
  "typecheck": "tsc --noEmit",
  "version:major": "yarn version major",
  "version:minor": "yarn version minor",
  "version:patch": "yarn version patch",
  "version:sync": "node ../../scripts/injectVersion.mjs"
}
```

**`.claude-plugin/plugin.json`:** seiri's fields with name `blas`, version `0.0.1`, the description above, keywords `["claude-code","plugin","writing","revision","rules"]`, homepage `…/tree/main/plugins/blas`, `"skills": "./skills/"`, `"mcpServers": "./.mcp.json"`. No `agents`, no `hooks`.

**Edit:** root `package.json` alias, `scripts/typecheckAll.mjs` `CONSUMERS`, `.filid/config.json` exemption (exact edits in 2.2). Then run `yarn install`.

**Commit:** the files above plus `yarn.lock`.

**Gate:**
- CHECK: `yarn typecheck --only=@ogham/blas && yarn node -e "console.log('BLAS_TYPECHECK_OK')"` / EXPECT: `BLAS_TYPECHECK_OK`

### Stage 2: rule lines and composition

**Purpose:** the policy text is produced correctly from manifest, templates and a selection.

**Create:** `templates/INTENT.md`, `templates/DETAIL.md`, `templates/rules/manifest.json`, fourteen `templates/rules/<key>.md`, `src/core/INTENT.md`, `src/core/ruleFile/INTENT.md`, `DETAIL.md`, the three loaders, the three `compose/` files, a partial `ruleFile/index.ts`, and `__tests__/composePolicy.test.ts`.

**Create as well:** `plugins/blas/vitest.config.ts` and `vitest.setup.ts`. Vitest searches upward for a config, so without the package config the run would load the root one; the package config and its root registration arrive together.

**Edit:** root `vitest.config.ts` (2.2).

**`manifest.json`:** `{ "version": "1.0", "lines": [...] }` with exactly these entries in this order. Each `.md` file holds its Text column plus one LF.

| key | kind | scope | minLevel | title | description | Text |
|---|---|---|---|---|---|---|
| `maxims` | basic | both | | Grice's maxims | Say what you have grounds for, as much as needed, only what is relevant, in a clear order. | `Follow Grice's maxims.` |
| `concision` | basic | both | | Concision | Remove words that carry no meaning. | `Omit needless words.` |
| `full-terms` | taste | both | copyedit | Full terms | Write terms out instead of abbreviating them. | `Write terms in full.` |
| `positive-form` | taste | both | copyedit | Positive form | State what is, instead of what is not. | `Put statements in positive form.` |
| `concrete-language` | taste | both | copyedit | Concrete language | Prefer specific words and figures to intensifiers. | `Use definite, specific, concrete language.` |
| `operation-contract` | taste | write | | Operation contract | Explain an operation by its precondition, action and result. | `Explain an operation as precondition, action, result.` |
| `stated-premises` | taste | write | | Stated premises | Begin an argument from stated definitions and premises. | `Argue from stated definitions and premises.` |
| `outside-reader` | taste | write | | Outside reader | Write for a reader who does not share your context. | `Write for a reader who lacks your context.` |
| `level-proofread` | level | revise | | Proofread | Change only typos and notation. | `Revise as a proofread.` |
| `level-copyedit` | level | revise | | Copyedit | Refine words and sentences; keep meaning, facts, structure and length. | `Revise as a copyedit.` |
| `level-line-edit` | level | revise | | Line edit | Merge, split and reorder sentences; keep meaning and facts. | `Revise as a line edit.` |
| `level-rewrite` | level | revise | | Rewrite | May change structure and add facts. | `Revise as a rewrite.` |
| `keep-claims` | basic | revise | | Keep claims | Leave each claim as strong as the source states it. | `Keep every claim as strong as the source states it: the same certainty, scope and frequency.` |
| `keep-facts` | basic | revise | | Keep facts | Leave numbers, names, dates, quotations, code and identifiers as written. | `Keep numbers, names, dates, quotations, code and identifiers exactly as written.` |

`grounding` is one English sentence per line. The main agent writes it from the notes in `.metadata/blas/rules.md` ("규칙 줄" section). It is never deployed.

**Tests in `composePolicy.test.ts`** (`// filid:contract AC-composition`, real templates through `loadPolicySource`):
1. All six tastes at `copyedit`: the output equals the 14-line block of blueprint section 4.1 plus `\n`, and `trimEnd().length === 587`.
2. No tastes: the output equals the 7-line block plus `\n`, length 312.
3. Each level places its own line first in the revise group.
4. Only write-scope tastes selected: three headers in the order both, write, revise.
5. `resolveSelection` drops an unknown taste with a warning.
6. `resolveSelection` drops the three wording tastes at `proofread` and keeps the three write-only ones.
7. `resolveSelection` falls back to `copyedit` for an unknown level and stays silent when `level` is absent.
8. `resolveSelection` returns manifest order for shuffled, duplicated input.
9. `requireSelection` throws `not available at level "proofread"`.
10. `loadManifest` throws on a fixture missing `level-rewrite`.
11. `loadRuleTexts` throws on a two-line fixture template.
12. The set of `.md` files in `templates/rules` equals the manifest keys, and every text is shorter than 1,000 characters.

**Commit:** the files above.

**Gates** (the typecheck gate builds the shared `dist` that vitest needs, so run it first):
- CHECK: `yarn typecheck --only=@ogham/blas && yarn node -e "console.log('BLAS_TYPECHECK_OK')"` / EXPECT: `BLAS_TYPECHECK_OK`
- CHECK: `yarn workspace @ogham/blas test:run src/core/ruleFile/__tests__/composePolicy.test.ts && yarn node -e "console.log('BLAS_COMPOSE_OK')"` / EXPECT: `BLAS_COMPOSE_OK`

### Stage 3: config layers and deployment

**Purpose:** plan, apply, status and scope move work on both hosts.

**Create:**
- `src/core/utils/findRepoRoot.ts`.
- `src/core/config/**`.
- The remaining `src/core/ruleFile/{utils,status,sync}/**`.
- `ruleFile/index.ts` (complete), `src/core/index.ts`.
- `__tests__/policyDeploy.test.ts`, `config/__tests__/configScope.test.ts`.

**Tests in `policyDeploy.test.ts`** (`// filid:contract AC-deployment`). Setup: a tmp repo with `.git`; the user layer is isolated by the setup file's `CLAUDE_CONFIG_DIR`; Codex cases set `OGHAM_HOST=codex` and a tmp `CODEX_HOME`.
1. Plan on a clean user scope reports `copy`, writes nothing, returns a revision and `deployed: null`.
2. Apply with that revision writes `<CLAUDE_CONFIG_DIR>/rules/blas_writing-policy.md` equal to `composed`.
3. A second apply reports `unchanged`.
4. A hand-edited file is planned as `update` and overwritten by apply.
5. A stale revision (file changed after plan) gives `applied: false`, `conflict` outcomes and unchanged bytes.
6. A null revision gives `applied: false` and writes nothing.
7. Plan for project while user is deployed reports `otherScope` with `scope: 'user'`.
8. That apply writes the project file and removes the user file (`otherScope.removed === true`).
9. The reverse move from project to user works.
10. `getPolicyStatus`: `inSync` is true after apply and false after the selection changes.
11. Codex: apply writes the marked section into `<repo>/AGENTS.md`, keeps the text outside the markers, and `deployedText` equals `composed.trim()`.
12. Codex: re-apply is idempotent (one section).
13. Unknown host (`OGHAM_HOST=other`): plan returns `unsupported`, `applied: false`.
14. A project root in a subdirectory resolves the target at the `.git` root.

**Tests in `configScope.test.ts`:**
1. No config: `initialScope` is `user`, both configs are `{ level: 'copyedit', tastes: [] }`.
2. User only: `user`.
3. Project present: `project`.
4. The Project view inherits user tastes when the project file sets only `level`.
5. A corrupt user file gives defaults plus a warning and does not throw.
6. `writeConfig('project')` creates `.blas/config.json` and no `.gitignore`.
7. `writeConfig('user')` leaves the project file untouched.

**Commit:** the files above.

**Gates:** the typecheck gate, then
- CHECK: `yarn workspace @ogham/blas test:run src/core && yarn node -e "console.log('BLAS_DEPLOY_OK')"` / EXPECT: `BLAS_DEPLOY_OK`

### Stage 4: MCP server, settings tool, web server

**Purpose:** headless actions and the HTTP surface work with a stub page.

**Create:**
- `src/mcp/INTENT.md`, `src/mcp/index.ts`.
- `mcp/server/**`, `mcp/serverEntry/**`.
- `mcp/tools/INTENT.md`, `mcp/tools/index.ts`.
- `mcp/tools/settings/**`, including `webServer/**` and both test files.
- `scripts/build-mcp-server.mjs`.

**Differences from the seiri files named in section 3:**
- In every file copied from seiri, replace `INJECTION_PREFIX` with `LOG_PREFIX`, `RuleDocSyncResult` with `PolicySyncResult`, and `__SEIRI_STATE__` with `__BLAS_STATE__` (including the regex in `build-settings-html.mjs`). seiri's `constants/plugin.ts` imports hook types and is not copied. `loadSettingsHtml.ts` is verbatim apart from that substitution.
- `settings.ts` imports `startSettingsServer` from `./webServer/index.js` and passes it to `openSettingsPage` as a parameter. A helper folder does not import its owner's child module (`.claude/rules/filid_fractal-boundaries.md` section 5); only the module body assembles its children.
- `serialization/`: `toolResult.ts` exports `toolResult` and `toolError.ts` exports `toolError`, one function per file.
- `createServer.ts`: one `registerTool` with the 4.4 schema and description. No gates or runtime tools.
- `startServer.ts`: only `await createServer().connect(new StdioServerTransport())`.
- `serverEntry.ts`: uses `LOG_PREFIX`.
- `openSettingsPage.ts`:
  - Wait constants come from `constants/http.ts`.
  - The plugin-root error text names blas.
  - `loadPolicySource(plugin)` is called inside each of the three callbacks, so a template edit shows on refresh.
  - Messages are otherwise unchanged.
- `webServer.ts`: `SETTINGS_SERVER_IDLE_MS` is imported; `planSave` returns `PolicySyncResult`.
- `handlePlan.ts`: replies `{ success: true, policy }`.
- `handleSave.ts`: reads `summary.policy.landed` and `summary.policy.applied` and replies with the key `policy`.
- `readSaveBody.ts`, `handleClose.ts`, `handleGetRoot.ts`, `routes.ts`, `routeContext.ts`: only type names and the placeholder change.

**Tests in `webServer/__tests__/webServer.test.ts`** (real server, stub `settingsHtml` containing `'__BLAS_STATE__'`, real `planSave` and `persistSave` on a tmp repo):
1. A request without the token gets 401.
2. `GET /` injects the state JSON and the literal placeholder is gone.
3. `/plan` returns `composed` and a revision and writes nothing.
4. `/save` with that revision writes the rule file and the config and settles `saved`.
5. `/save` with a stale revision replies `Preview changed`, writes neither file, and leaves the waiter pending.
6. `/save` with no revision writes nothing.
7. `/plan` with `level: 'proofread'` and `tastes: ['full-terms']` gets a non-2xx reply whose message contains `not available`.
8. A body with an unknown level gets 400 with `errors`.
9. `/close` settles waiters as `closed`.
10. `awaitSettled` returns `pending` on timeout.
11. A POST with a foreign `Origin` is rejected.

**Tests in `tools/settings/__tests__/settings.test.ts`** (sets `CLAUDE_PLUGIN_ROOT` to the package root as seiri's test does):
1. `manifest` returns 14 lines.
2. `status` on a fresh repo returns `scope: 'user'` and both layers `deployed: false`.
3. `plan` then `sync` with the revision writes the file and the user config; a following `status` shows `inSync: true`.
4. `sync` without `revision` throws.
5. `plan` without `tastes` throws.
6. `sync` to project after user reports `otherScope.removed` and writes `.blas/config.json`.
7. After a move from project back to user, `status` reports both layers and `scope: 'user'` although `.blas/config.json` still exists.
8. `buildSettingsState` lists four levels and six tastes with `minLevel: 'copyedit'` on exactly three.

**Commit:** the files above.

**Gates:** the typecheck gate, then
- CHECK: `yarn workspace @ogham/blas test:run src/mcp/tools && yarn node -e "console.log('BLAS_TOOL_OK')"` / EXPECT: `BLAS_TOOL_OK`

### Stage 5: settings page, bundle, end to end

**Purpose:** the built page drives the same server; the bundle exposes the tool.

**Documents first:**
- `src/mcp/pages/INTENT.md`, `pages/settings/INTENT.md`, `DETAIL.md`.
- `shared/cross-platform/DETAIL.md` "설정 페이지 계약":
  - Change "7곳" to "8곳".
  - Add `blas` to shape A.
  - Add `blas` to the sentence naming `filid` and `seiri` as pages whose toggle also selects the rule channel.
  - Note that the blas `.scope-hint__path` shows the rule file target.

**Create:** `pages/index.ts`, `pages/settings/index.ts`, `index.html`, `styles/styles.css`, `scripts/app.js`, `pages/settings/__tests__/settingsPage.test.ts`, `scripts/build-settings-html.mjs`, `playwright.config.ts`, `e2e/settings.spec.ts`, `src/__tests__/wiring.test.ts`.

**`index.html`:** seiri's shell with four sections.
- Masthead: brand, the scope crumb, a lede naming `blas_writing-policy.md`, `#scope_hint`, `#project-root`.
- Revision level: `#levels`.
- Tastes: `#tastes`.
- Preview: `#preview-move`, `#preview-file`, `#preview-diff`.
- The Actions and Status blocks are unchanged.
- There is no Advanced section and no `data-config-path` (shape A).

**`styles.css`:** seiri's file with these changes.
- Rename the `.dial*` selectors to `.level*` and the `.rule*` selectors to `.taste*`.
- Remove `.rule-drift`, `.tag`, `.tag-drift`, `.scope-badge`, `.facts`, `.section--collapsible`, `.section-summary*`, `.section-chevron`.
- Add `.taste.is-disabled`, `.taste-reason`, `.preview-file`.

**`app.js`:** standalone IIFE in seiri's style, DOM built with `textContent` only.
- `scope = state.initialScope`.
- `seatLayer()` copies `state.layers[scope].config` into `level` and `tastes`.
- `renderLevels()` and `renderTastes()`.
  - A taste is disabled when `minLevel` ranks above `level` in `state.options.levels` order.
  - A disabled taste is removed from `tastes`.
  - Its `.taste-reason` reads `Not available at <level title>: needs <minLevel title> or higher.`
- `renderScope()` as seiri, without badges. The hint path is `state.layers[scope].target`.
- `body()` returns `{ scope, config: { level, tastes }, revision: previewRevision }`.
- `refreshPreview()` posts `/plan` and renders:
  - `policy.composed` in `#preview-file`;
  - `diffLines(policy.deployed, policy.composed)` in `#preview-diff`;
  - the `otherScope` note in `#preview-move`;
  - the save label `Save & move` when `otherScope` is present.
- `diffLines`: both texts are split after `trimEnd()`, so a missing final newline never shows as a row. Lines of `composed` absent from `deployed` are `add`; lines of `deployed` absent from `composed` are `remove`. When both sets are empty, show `Nothing would change.`
- `save()` and close as seiri, reading `data.policy`.

**`build-settings-html.mjs`:** seiri's file with the placeholder regex for `__BLAS_STATE__`.

**Tests in `settingsPage.test.ts`** (static reads of `app.js`, as seiri `settingsScopeWiring.test.ts`):
1. `var scope = state.initialScope` evaluates to the server value for both scopes.
2. The page seats `level` and `tastes` from `state.layers[scope].config`.
3. The scope change handler calls `seatLayer`, `renderLevels`, `renderTastes`, `refreshPreview`.
4. No `innerHTML`, no `.claude/rules/` literal, no external URL.

**Tests in `wiring.test.ts`** (`// filid:contract AC-boundary-wiring`):
1. `index.html` contains `STATE_PLACEHOLDER`.
2. The build script contains it.
3. `app.js` contains each of `Route.PLAN`, `Route.SAVE`, `Route.CLOSE` quoted.
4. `app.js` contains `revision: previewRevision` and `data.policy.revision`.
5. `.mcp.json` has exactly the key `tools`.
6. `createServer.ts` has exactly one `server.registerTool(` and the enum `['open', 'status', 'manifest', 'plan', 'sync']`.
7. The built `bridge/mcp-server.cjs` lists exactly `['settings']` with `inputSchema.type === 'object'` (seiri's stdio client case, tmp cwd).
8. `.claude-plugin/plugin.json` has no `agents` and no `hooks`, and `skills` is `./skills/`.

**`e2e/settings.spec.ts`** mirrors seiri's helpers: `OGHAM_NO_BROWSER=1`, `CLAUDE_PLUGIN_ROOT` set to the package root, tmp `CLAUDE_CONFIG_DIR`, `handleSettings` imported from `../src/index.js` once Stage 5 adds that export.
1. The page is served with state and the bare origin gets 401; User is checked, `copyedit` is checked, six tastes are unchecked, and the preview shows the 7-line file.
2. Choosing Proofread disables exactly three tastes with a reason; write-only tastes stay enabled.
3. Checking a taste adds its line to the preview.
4. Save on user scope: status shows `Saved`, the long poll resolves `saved`, and the rule file and user config exist under the tmp state directory.
5. Switch to Project with a user file deployed: the preview names the removal, the label is `Save & move`; after saving, the project file exists and the user file is gone.
6. A hand-edited deployed file is overwritten on save.
7. A stale save reports `preview changed`, writes nothing, and the poll stays `pending`; a second save succeeds.
8. Close resolves `closed` and writes no config.
9. A second `open` returns the same URL.

**Edit:** `src/index.ts` adds `handleSettings` and its input and output types.

**Commit:** sources only. Exclude `bridge/`, `public/`, `dist/`.

**Gates, in this order:**
- CHECK: `yarn workspace @ogham/blas build:plugin && yarn node -e "console.log('BLAS_BUNDLE_OK')"` / EXPECT: `BLAS_BUNDLE_OK`
- CHECK: `yarn workspace @ogham/blas test:run src/mcp/pages src/__tests__/wiring.test.ts && yarn node -e "console.log('BLAS_PAGE_OK')"` / EXPECT: `BLAS_PAGE_OK`
- CHECK: `yarn workspace @ogham/blas test:e2e && yarn node -e "console.log('BLAS_E2E_OK')"` / EXPECT: `BLAS_E2E_OK`

The bundle wiring case depends on the first gate's output, so the second gate cannot run before it.

### Stage 6: skills

**Purpose:** six skills within budget, with the setup contract fixed.

**Create:** `skills/{essay,changelog,persuasion,logic,specification}/SKILL.md` (bodies by the main agent), `skills/essay/patterns.md`, `skills/setup/SKILL.md` (below), `src/__tests__/size.test.ts`.

**Inputs for the five purpose-skill bodies:**
- Blueprint section 4.5: the form each skill keeps, and that a body holds only what is specific to its purpose. Revision depth, added facts and length belong to the rule file, with one exception the blueprint states: `changelog` never grows longer than its source.
- `rules.md`, section "목적 스킬로 옮긴 것": the material F01, F11, F12, F15, F18, F19, F21, F23, F24, F26 and the skill each goes to.
- `research/genre-constraints.md`, section E.1: the forms to keep and the harmful edits per family.
- Blueprint section 6.6: `essay` keeps its pattern list in `patterns.md`, read on demand. The list is rewritten from humanizer's 26 patterns to describe each habit without tying it to one language, and carries the source and licence line.
- Each body states that it governs the document text while the session's output style governs the reply around it, and that the skill and the rule file decide inside the document.

**Frontmatter for the five purpose skills**, keys in this order (`scripts/formatSkillFrontmatter.mjs`):
- `name`
- `user-invocable: true`
- `description` (states which documents the skill is for)
- `argument-hint`
- `version: '0.0.1'`
- `complexity`
- `plugin: blas`

No `disable-model-invocation`. A skill that names no blas MCP tool carries no marker comment.

**`skills/setup/SKILL.md`:**

```markdown
---
name: setup
user-invocable: true
disable-model-invocation: true
description: 'Choose the revision level and writing tastes blas deploys as one rule file; a local settings page previews the file before anything is written.'
argument-hint: '[path]'
version: '0.0.1'
complexity: simple
plugin: blas
---

# setup — choose the writing policy

<!-- ogham-mcp-tools:blas -->

Deploys one rule file, `blas_writing-policy.md`, to the user or the project rule channel of the active host, which loads it every session. Nothing is written before you confirm.

## Workflow

**Phase 1 — settings page.** Call `mcp__plugin_blas_tools__settings({ action: "open", project_root: "<absolute-path>", wait_seconds: 300 })`. It blocks until the user acts. Dispatch on `result.status`, same response:

- `saved` — report `result.summary` in a line or two: scope, level, tastes, and each action in `summary.policy.outcomes`. When `summary.policy.otherScope` is present, say the file was removed from that scope.
- `pending` — call once more. If still pending, surface `result.url` and stop.
- `closed` — nothing changed. Say so and stop.

**Phase 2 — headless fallback.** Only when Phase 1 cannot open a browser. Then:

1. `mcp__plugin_blas_tools__settings({ action: "manifest", project_root })` — the levels and tastes on offer, and each taste's `minLevel`.
2. `mcp__plugin_blas_tools__settings({ action: "status", project_root })` — the stored selection per scope and whether the deployed file matches it.
3. `mcp__plugin_blas_tools__settings({ action: "plan", project_root, scope, level, tastes })` — show `result.composed` and `result.otherScope`, get explicit confirmation, retain `result.revision`.
4. `mcp__plugin_blas_tools__settings({ action: "sync", project_root, scope, level, tastes, revision })` — only after that confirmation, passing the revision from step 3.

## Rules

- Never skip the plan step or omit its revision from sync. The rule file is a standing instruction read every session; the user decides what lands before it lands.
- Saving replaces the whole file. Edits made by hand to the deployed file are overwritten; say so when `status` reports `inSync: false`.
- Choosing a scope moves the file: the copy at the other scope is removed. Say so before sync when `plan` reports `otherScope`.
- A taste whose `minLevel` is above the chosen level is rejected by `plan`. Offer it only at that level or higher.
- Use scope `user` unless the user asks for the repository.
```

**Tests in `size.test.ts`** (`// filid:contract AC-standing-size`):
1. Every `skills/*/SKILL.md` is at most `SKILL_MAX_BYTES`.
2. The sorted skill directory list equals `SHIPPED_SKILLS`.
3. Every purpose skill's `description` begins with `Write or revise` and contains `Use when`, so a model choosing by description can tell which documents the skill is for.

**Commit:** the files above.

**Gates:**
- CHECK: `yarn workspace @ogham/blas test:run src/__tests__/size.test.ts && yarn node -e "console.log('BLAS_SIZE_OK')"` / EXPECT: `BLAS_SIZE_OK`
- CHECK: `node scripts/formatSkillFrontmatter.mjs plugins/blas --check && echo BLAS_FRONTMATTER_OK` / EXPECT: `BLAS_FRONTMATTER_OK`
- CHECK: `node --test scripts/__tests__/mcpToolMarkers.test.mjs && echo MCP_MARKERS_OK` / EXPECT: `MCP_MARKERS_OK`

### Stage 7: usage documents and marketplace source

**Purpose:** a user can find and understand the plugin.

**Create:** `plugins/blas/README.md` in English with seiri's headings (What it does, Install, Design, Skills, License), `README-ko_kr.md` in Korean, and `plugins/blas/skills/essay/NOTICE.md` holding the MIT licence text of blader/humanizer, because `patterns.md` beside it is adapted from it. The notice sits with the file it covers; a plugin root holds only its documents and entry points.

**Edit:** `.claude-plugin/marketplace.json` (2.2).

**Commit:** those four files: both READMEs, `NOTICE.md` and `.claude-plugin/marketplace.json`.

**Gates:**
- CHECK: `node scripts/formatMarkdown.mjs plugins/blas --check && echo BLAS_MD_OK` / EXPECT: `BLAS_MD_OK`
- CHECK: `yarn eslint plugins/blas && yarn node -e "console.log('BLAS_LINT_OK')"` / EXPECT: `BLAS_LINT_OK`
- CHECK: `yarn prettier --check plugins/blas/src plugins/blas/e2e && yarn node -e "console.log('BLAS_FORMAT_OK')"` / EXPECT: `BLAS_FORMAT_OK`

### Stage 8: adapter build commit

**Purpose:** CI's adapter gate is green; the full build works.

**Run:** `yarn workspace @ogham/blas build`, then `yarn plugin:adapters`.

**Commit only:** `plugins/blas/plugin.json`, `plugins/blas/mcp_config.json`, `plugins/blas/.codex-plugin/**`, `.agents/plugins/marketplace.json`.

**Do not commit:** `bridge/`, `public/`, `dist/`.

**Gates:**
- CHECK: `yarn workspace @ogham/blas build` / EXPECT: `✓ sync:` (the last step of the build chain prints this line only when every earlier step succeeded; joined to a second command this build runs inside the sandbox, which refuses to replace the bundle files)
- CHECK: `yarn plugin:adapters:check && yarn node -e "console.log('ADAPTERS_OK')"` / EXPECT: `ADAPTERS_OK`
- CHECK: `yarn workspace @ogham/blas test:run && yarn node -e "console.log('BLAS_UNIT_OK')"` / EXPECT: `BLAS_UNIT_OK`
- CHECK: `yarn typecheck && yarn node -e "console.log('ALL_TYPECHECK_OK')"` / EXPECT: `ALL_TYPECHECK_OK` (the build config excludes test files and vitest does not type-check, so this is the only check that covers tests written after Stage 4)
- CHECK: `yarn node --test scripts/__tests__/*.test.mjs && yarn node -e "console.log('SCRIPTS_TESTS_OK')"` / EXPECT: `SCRIPTS_TESTS_OK`

Run the Stage 1 typecheck gate again at the end of every stage from 5 on.

**Structure check, not a shell command:** filid has no CLI (`plugins/filid/package.json` has no `bin`). The main agent runs the filid structure scan through its MCP tool once here and treats any finding under `plugins/blas` as a failed gate.

## 6. Risks and unresolved decisions

**Rejected alternatives**
- A blas-local wrapper around `resolveInitialConfigScope`: it leaves the shared documents claiming one decision point while a second exists. It is three lines and can replace Stage 0 if the main agent prefers not to touch shared code.
- `src/mcp/webServer/` as the blueprint draws it: import cycle with the settings tool.
- One deployed file per rule line: already rejected by blueprint section 4.1.
- A custom outcome mapping like seiri's `mapRuleSyncResult`: `ArtifactOutcome` already serves a single document.
- Composing or diffing on the server for the page: the server composes; only the line diff runs in the page, because it is display.
- Deleting the other layer's config on a move: it removes a committed file by side effect, which the shared settings contract calls the wrong affordance.

**Complexity:** composition is O(14 lines). The page diff is O(n·m) over at most a few dozen lines. Each plan or apply touches at most two channels and a fixed number of files. Nothing scales with user input.

**Assumptions to confirm**
- The plugin root classifies as a fractal through `package.json` exports, as seiri's root does. Confirmed only by the Stage 8 filid scan.
- `yarn prettier --check` passes on a tree formatted like seiri's. The main agent can calibrate by running it once on `plugins/seiri/src`.
- The Playwright Chromium browser is installed locally, as seiri's e2e needs.
- `yarn install` for the new workspace adds only a workspace block to `yarn.lock`.

**Decisions (settled by the main agent; reasons in adr.md)**

| Item | Decision |
|---|---|
| Creating `plugins/blas/.mcp.json` | The sandbox refuses the write (verified). Vincent creates the file from 2.2. Stages 0 to 4, 6 and 7 proceed without it; wiring case 5 in Stage 5 and both Stage 8 gates need it, because the plugin compiler throws on the setup skill's tool reference when no server is declared. |
| Opening scope after a move | The scope that holds the deployed rule file wins; config presence is the fallback (4.6). |
| Fresh setup opens on `user` | The shared `resolveInitialConfigScope` gains an optional second argument (Stage 0). |
| Document language | `INTENT.md` in English, `DETAIL.md` body in Korean with English headings, as in seiri. |
| `.scope-hint__path` | Shows the rule file target. |
| Root README catalogs | No edit; Vincent decides at release. |
| `bridge/` and `public/` | Not committed at 0.0.1; they belong to Vincent's 0.1.0 commit. |
| Nested closures in `webServer.ts` | Keep seiri's shape. |
| Version | Stays at 0.0.1 for every stage; a bump is a release in this repository. |

