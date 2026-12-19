Answer: Every plugin that persists user data keeps it under `~/.claude/plugins/<name>/`. All of them reach that directory through `pluginCache(name)` in `@ogham/cross-platform`. I found no use of `CLAUDE_PLUGIN_DATA` for storage. The closest precedent for a capped, non-growing document set is seiri's directive set, but it is project-local (`.seiri/directives/`), not user-global. Per-project data uses a dot-directory in the repo, or a hash directory under the plugin directory.

**1. Data locations**
- Shared helper: `pluginCache(pkg, version?)` returns `join(stateRoot(), "plugins", pkg)` (`shared/cross-platform/src/paths/state/pluginCache.ts`).
  - `stateRoot()` uses `$CLAUDE_CONFIG_DIR`, falling back to `~/.claude`. The Codex equivalent is `CODEX_HOME` (`.../hostRegistry/operations/registry.ts:15-21`).
  - `paths/INTENT.md` forbids hardcoding `homedir()` in callers.
- Plugins calling it: atlassian (`src/constants/paths.ts:6`), entrez (`:11`), r-statistics (`:7`), deilen (`:7`), cennad (`src/constants/paths.ts`), maencof (`src/core/cacheManager/operations/getCacheDir.ts:12`).
  - maencof's directory is `pluginCache('maencof')/<cwdHash>`, so it is per-project and hashed.
  - cennad also writes per-project hashed session directories (`sessions/<projectHash>`), plus `runtime/`, `artifacts/` and model caches.
- In-repo dot-directories, which are project-local:
  - seiri: `.seiri/` (`constants/files.ts`)
  - filid: `.filid/` (`constants/infraDefaults.ts:1`)
  - deilen: `.deilen/`
  - imbas: `.imbas/<PROJECT_REF>/runs/<run_id>/state.json` (`plugins/imbas/DETAIL.md:8`)
  - maencof: `.maencof/` for the graph cache and `.maencof-meta/` for operational metadata (`constants/directories.ts`)
- Not determined: maencof-lens and prawf storage. I did not read them past a grep hit.

**2. Contents and formats**
- User config is `config.json` per plugin, with Zod validation (cennad, seiri, filid, deilen).
- Seiri state files are JSON and JSONL. They are written by the MCP `runtime` tool, and also by hooks (the bind record).
- maencof keeps `.maencof-meta/personal-context.json`, with caps (`constants/personalContext.ts:16-39`). It is injected at SessionStart inside a `personal-context` XML tag.
- I did not check each plugin's other files individually.

**3. Seiri directive set** (`plugins/seiri/src/constants/directives.ts`)
- Location: `.seiri/directives/<set>/`, kebab-case, project-local. `.seiri/.gitignore` ignores `directives/`, `sessions/`, `tasks/` and `runtime.json`.
- Documents and caps in UTF-8 bytes (`:18-25`):

| File | Purpose | Cap |
|---|---|---|
| `index.md` | goal, principles, what to read; the injected entry | 2048 |
| `principles.md` | rules in force, prohibitions | 4096 |
| `dashboard.md` | state only | 2048 |
| `orchestration.md` | stages and which agent runs them | 2048 |
| `notepad.jsonl` | short undistilled notes, append-only | 4096 |
| `history.jsonl` | past events and decisions | 16384 |

- Other limits:
  - Extension documents: 8192 each, 32768 in total (`:28,31`).
  - Markdown lines: 400 code points outside fenced code (`:34`).
  - SessionStart context: 8192 for both Claude and Codex (`:12`).
  - A retrospective becomes due at 3072 notepad bytes (`:41`).
  - History is truncated to 8192 once it passes 16384 (`:79-83`).
- Enforcement:
  - Writes by file tools are not blocked. The inspection code (`core/directives/utils/inspection/findLimitViolations.ts`, `findLongLines.ts`) reports an `over_limit` violation.
  - The MCP `append` op rejects text over a character cap and tells the agent to shorten it (`appendRecord.ts:20,61`). A write that lands over a file cap succeeds and returns the violation, and it makes a retrospective due (`:45,97`).
  - `index.md` must name every other file in a code span, or the file is reported `unlisted` (`references/structure.md`).
  - Document and skill byte caps are asserted in `src/__tests__/size.test.ts`, per `constants/budgets.ts`. That file names the tests of the 4096-byte skill cap and the 10240-byte persist-directives total.
- Binding (`binding.json`, written under a `binding.lock` directory):
  - `scope: 'session'` requires a hashed `actor`; `all` covers every main session in the checkout (`readDirectiveBinding.ts`).
  - The PostToolUse hook commits the binding. It checks that the tool was `runtime` with `action:"directives"` and `directives_op:"bind"`, that the reply was accepted, and that the repository root matches. It then emits the line `[seiri] Directives <set> bound ...` (`hooks/postToolUse/utils/commitDirectiveBinding.ts:94`).
  - Binding needs dial `standard` or higher, otherwise it returns `dial_low`.
- Injection: the setup hook (`hooks/setup/setup.ts:71-77`, `compactDirectiveLines`) injects `index.md` after compaction, and the index names what to read next. Over budget, it injects only the set directory names. The SessionStart/compaction event names are in `hooks.json`, which I did not read.

**4. Other precedents**
- maencof `personal-context.json`: caps of 10 active states, 20 topics and 7 injected topics, plus character limits per field.
- filid facts: a size cap on files it analyses (`constants/facts.ts:614`).
- imbas run state: per-run `state.json`, not capped (unknown).

**5. Config**
- Seiri dial (`core/infra/configLoader/INTENT.md:13`): three layers, effective value `runtime ?? project ?? user ?? off`, recomputed on every hook run.
  - User: `<stateRoot>/plugins/seiri/config.json`.
  - Project: `.seiri/config.json`, committed.
  - Valve: `.seiri/runtime.json`, untracked.
- cennad: `~/.claude/plugins/cennad/config.json`, overridden by `CENNAD_CONFIG_PATH`. A project layer exists. The SessionStart `injectStatic` hook reads it and falls back to defaults without ever blocking the session (`hooks/injectStatic/INTENT.md`).
- filid: user `pluginCache('filid')/config.json`, overridden by the project `.filid/config.json`. Hooks deliberately skip Zod because it exceeds the cold-start budget (`hooks/utils/readHookConfig.ts`).
- Shared resolver: `resolveConfigLayers({pluginName, projectRoot, projectDirName, fileName})` (`shared/cross-platform/src/configScope/layers/`). User layer is `pluginCache(name)/config.json`, project layer is `<root>/.<name>/config.json`. `mergeConfigLayers` also exists.

**6. Constraints**
- `CLAUDE_PLUGIN_ROOT` is the install directory, read-only for bundled assets: hook commands and rule templates (`hooks/hooks.json`, `hooks/setup/setup.ts:100`).
- cennad's README (line 167) and `core/configManager/INTENT.md` state that `CLAUDE_PLUGIN_DATA` is ignored for storage. Data lives in the stable `~/.claude/plugins/<name>/`, which has no version segment unless `pluginCache(pkg, version)` is called.
- I found no written statement that the install directory is replaced on update. That is unknown from the repo.

Evidence files, all under `/Users/Vincent/Workspace/ogham/`: `plugins/seiri/src/constants/directives.ts`, `plugins/seiri/src/constants/budgets.ts`, `shared/cross-platform/src/paths/state/pluginCache.ts`.

Not covered: `.codex-plugin` and the `bridge/` artifacts, the maencof-lens, prawf and imbas source, the exact hook event names in each `hooks.json`, and the contents of `size.test.ts`.
