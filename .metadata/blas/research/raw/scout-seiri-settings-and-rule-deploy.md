Answer: seiri uses nothing from `@ogham/agent-artifacts` for single-block instruction work, but the package does support an owned block with markers. A one-file, key-per-line rule can be deployed with the existing helpers. Seiri's rule path is one file per rule. In seiri, the layer default is `project` in code, not `user`.

**1. Settings page**
- The tool is `handleSettings` in `plugins/seiri/src/mcp/tools/settings/settings.ts`. Its actions are `open`, `status`, `manifest`, `plan` and `sync` (`types/settingsContract.ts`).
- Input is `{action, project_root?, wait_seconds?, selections?, resync?, revision?}`.
- `status` returns `RuleDocStatus[]` and `manifest` returns `RuleDocsManifest`. `plan` and `sync` return `{result: RuleDocSyncResult, selected}` and need `selections`. `open` is in `handlers/openSettingsPage.ts`, and the other four are in `handlers/syncRuleDocs.ts`.
- The page source is `src/mcp/pages/settings/` (`index.html`, `styles/styles.css`, `scripts/app.js`). `scripts/build-settings-html.mjs` (`yarn build:pages`) inlines and minifies it into `public/settings.html`. The build fails if the `__SEIRI_STATE__` placeholder (`constants/http.ts`) is lost.
- `loadSettingsHtml()` reads that file at runtime, first from `pluginRoot()` and then by walking up from the module.
- The server is `startSettingsServer` in `webServer/webServer.ts`. It uses `node:http`, listens on `127.0.0.1` port 0 (an OS-picked free port), and builds the URL `http://127.0.0.1:<port>/?token=…`.
- Guards come from `@ogham/http-kit` (`generateToken`, `inspectRequest`, `sendJson`), run in `webServer/routing/routes.ts`. The check order is loopback Host, token, POST Origin, then Content-Type.
- Routes are `GET /`, `POST /plan`, `POST /save` and `POST /close` (the `Route` constant in `constants/http.ts`).
- The browser opens through `openBrowser` from `@ogham/cross-platform`. The `OGHAM_NO_BROWSER` environment variable (exported as `NO_BROWSER_ENV`) suppresses it.
- `wait_seconds` defaults to 300 and is clamped to 1–600. The tool awaits `server.awaitSettled(wait, extra.signal)`.
- `saved` returns a summary and the token-less origin URL. `closed` returns the origin URL. `pending` returns the tokened URL and keeps the server alive, so a repeat `open` call resumes the same session.
- Shutdown is a 5-minute idle timer (`SETTINGS_SERVER_IDLE_MS`), which is extended while a waiter is active. It also happens on `/close`, on a server error, or when a different project root replaces the server. Seiri's source does not call `@ogham/session-finalizer`; it is declared in `plugins/seiri/package.json:81`, and I found no use of it in seiri's `src`, `scripts` or `hooks`.
- Unit tests are `settings/__tests__/{webServer,settingsState,settings}.test.ts` plus `pages/settings/__tests__/{partialSave,settingsScopeWiring}.test.ts`. The end-to-end test is `plugins/seiri/e2e/settings.spec.ts` (Playwright, `playwright.config.ts`, `yarn test:e2e`).

**2. Rule deployment (`plugins/seiri/src/core/ruleDocs`)**
- The functions are `planRuleDocs` and `applyRuleDocs` in `sync/`, and `getRuleDocsStatus` (both layers) and `getRuleDocsChannel` in `status/`. `buildRuleDocsStatus` is used directly by hooks, and `loadManifest` is exported from the barrel. All of these are in `index.ts` except `buildRuleDocsStatus`, which hooks import directly.
- Both sync functions call `createSeiriRuleManager`, which calls `createRuleDocumentManager({owner:'seiri', target})`. Then `manager.plan(request)` and `manager.apply(plan)` run. Status uses `inspectRuleDocumentStatus({owner, target}, docs)`.
- The request comes from `createRuleDocumentRequest`, giving `{documents, desired, replaceDrift}`. The documents come from `loadManagedRuleDocuments`, which reads `templates/rules/<filename>` and `manifest.json`.
- The preview revision comes from `createRulePlanRevision`. `apply` returns a `conflict` outcome if the preview revision is stale.
- Targets:
  - Claude project layer: `<repoRoot>/.claude/rules/<file>.md`, with a lock at `.claude/rules/.ogham-agent-rules`.
  - Claude user layer: `<hostStateRoot>/rules/`, where the root is `$CLAUDE_CONFIG_DIR` or `~/.claude`.
  - Codex: a `sections` target that writes into `AGENTS.override.md` if it is the effective file, otherwise `AGENTS.md`. The project one is under the repo root and the user one under `$CODEX_HOME` or `~/.codex`. The lock is `.ogham-agent-instructions`.
  - The `agy` host is treated as Claude (`resolveSeiriArtifactHost`).
- Owned-section marker per rule: `<!-- SEIRI:START:<filename> -->` … `<!-- SEIRI:END:<filename> -->`. The namespace is `owner.toUpperCase()` (`rules/planning/planSectionRules.ts:31`), and the id is the rule filename.
- Default layer: `planRuleDocs` and `applyRuleDocs` use `opts.scope ?? 'project'`. `ruleDocs/DETAIL.md` says "`project`(기본값)". The page picks its initial scope with `resolveInitialConfigScope` (project if a project config exists, else user if a user config exists, else project). So the default is the project layer, not the user layer. The page and the dial do let the user choose a layer.
- Switching layers moves the rules (`retireOtherScopeRules` runs after a successful apply) instead of copying them.
- Drift is a raw-byte sha256 comparison of the deployed rule against the template (`hashRuleContent`, with the section body trimmed). Rule fields are `deployedHash`, `expectedHash`, `inSync`, `active*`. A drifted file is overwritten only when its id is listed in `resync`.

**3. Owned block in one file**
- It is supported, in two ways.
  - `@ogham/cross-platform` has pure helpers. `sectionMarkers(namespace, id?)` gives `<!-- NS:START[:id] -->` and `<!-- NS:END[:id] -->`. `mergeSection(source, markers, body)` replaces the block in place and is idempotent. `readSection` returns the trimmed body or `null`, and `removeSection` removes it. Constants: `CLAUDE_INSTRUCTIONS_FILE`, `CODEX_INSTRUCTIONS_FILE` and `INSTRUCTIONS_FILES`.
  - `@ogham/agent-artifacts` exports `createInstructionSectionManager` (inspect, plan, apply). It also exports `createResolvedInstructionSectionManager`, `inspectHookInstructionSection` and `applyHookInstructionSection`.
- A block is identified by its markers. Default markers are `sectionMarkers(OWNER.toUpperCase(), id)`; `id` must match `/^[A-Za-z0-9][A-Za-z0-9._-]*$/`. Options also accept custom `markers`.
- A request is `{id?, content: string|null, replaceDrift, backup?: 'none'|'sibling'}`. `content: null` removes the block, and drift is replaced only when `replaceDrift` is true.
- The block body is an opaque string. A single rule file with key-bearing lines can be written, re-read and replaced as one block with the existing helpers, and I found no gap for that. Splitting by key, or per-line drift, would be new code.
- Seiri's own `src` does not import any instruction-section function. Its rule path uses only the rule manager.

**4. `.seiri/` (`plugins/seiri/src/constants/files.ts`)**
- `config.json` is committed and holds the dial baseline.
- `.gitignore` is written by `ensureSeiriDir` in `core/utils/ensureSeiriDir.ts`. The first line is `# Session-scoped seiri state — never committed.`, followed by the `UNTRACKED_CONFIG_FILES` entries: `runtime.json`, `session-signals.json`, `session-signals.lock`, `sessions/`, `tasks/`, `directives/`. Missing names are appended on later runs. A file without the header is left alone.
- Ignored (per the `UNTRACKED_CONFIG_FILES` list):
  - `runtime.json` is the session valve.
  - `sessions/` is actor metadata.
  - `tasks/` holds `plan.md`, `gates.md` and a `gates.lock` directory.
  - `directives/` holds directive sets.
  - The two `session-signals*` entries are old names that are never read or written.
- The project root is found by `findRepoRoot`, which walks up to the nearest `.git`. It falls back to the start directory if none is found.
- The user and project config layers come from `resolveConfigLayers` in `@ogham/cross-platform`, called via `configLayers(projectRoot)` with `projectDirName: '.seiri'` and `fileName: 'config.json'`. The user path is `pluginCache('seiri')/config.json`. Also exported from the package: `readConfigLayers`, `writeConfigLayer`, `mergeConfigLayers`, `buildConfigScopeState`.
- Retention: `IDLE_STATE_TTL` is 14 days. `bootSweep` (`mcp/server/lifecycle/bootSweep.ts`) runs from `startServer` via `setImmediate` after MCP connect. It calls `sweepStaleActors`, `sweepStaleTasks` and `sweepStaleDirectives`, and failures are swallowed.

**5. Cross-platform guarantees**
- Paths: `portableJoin`, `portableDirname`, `samePath`, `resolveContainedPath`, `requireAbsoluteRoot`, `hostStateRoot`, `pluginCache`.
- File I/O: `writeFileAtomicallySync` (sibling temp file plus rename), `readUtf8FileIfExistsSync`, `ensureDirectorySync`, `withFileLockSync`. Lock acquisition tolerates Windows `EPERM`, `EACCES` and `EBUSY` (`cross-platform/DETAIL.md:183`).
- URL opening: `openBrowser` uses `open` on macOS, `cmd.exe /c start "" <url>` on Windows, and `xdg-open` elsewhere (via `cross-spawn`).
- Process spawning: the package exports `spawnCli`, `spawnCliSync`, `execCli` and `spawnDetached`, plus `normalizeEol`. Seiri's source does not call them.
- Workspace root: `projectRoot(explicit?)` and `tryProjectRoot`. On Codex the model must supply `project_root`.
- Seiri's `loadSettingsHtml.ts` and `findRepoRoot.ts` import `node:fs` `existsSync` directly. The `serverEntry` bridge needs a Windows-safe temp-folder cleanup, as `AC-mcp-bundle-wiring` in `plugins/seiri/src/DETAIL.md` says.

**Not covered**
- I read the `webServer` handlers (`handlePlan`, `handleSave`) and `planSave.ts` only from the route table.
- I did not open the `.seiri/config.json` schema and the `sessions/` file layout.
- I did not read `plugins/seiri/hooks`.
- I did not read `.metadata/agent-artifacts/architecture.md`.
- `.mcp.json` was not read.
