Answer: deilen has no diff or comparison view and no diff library. It already supplies the pieces a comparison page needs: a loopback server, a token guard, a blocking feedback tool, and a two-layer settings page. The metadata docs are partly stale against the code. I list each mismatch below, and I used the code where they differ.

**1. MCP tools** (server name `tools`, registered in `plugins/deilen/src/mcp/server/lifecycle/createServer.ts:16-160`)
- `render_viewer` takes `content`, `path`, `title`, `options` and `project_root`, and returns immediately. Its `{session_id, url, status}` return comes from `.metadata/deilen/mcp-tools.md`. The tool calls `openBrowser` when `auto_open` is set (`renderViewer.ts:66`).
- `collect_feedback` takes `session_id`, `wait_seconds` (1 to 600) and `project_root`. It is the only blocking tool. It waits until the user submits, with a default of 600 s from `collect_timeout_seconds` (`collectFeedback.ts:52`). If the wait runs out it returns `{status:"pending", draft_count}`.
- `close_viewer` takes `session_id` and `project_root`. `open_settings` takes `project_root` and returns a URL. Neither blocks.
- Feedback reaches the model as the `collect_feedback` tool result, built in `collectFeedback/operations/buildFeedbackContent.ts`.
  - The first line is an instruction that depends on the user's intent (revise, discuss or dismiss).
  - A text block follows with the overall notes and the comments, each tied to a line range.
  - Each attached image is one base64 `image` block.
- Waiting is a per-session resolver slot in `core/sessionStore/resolver/feedbackResolver.ts`. The submit handler, the timeout, an abort signal, a close and a superseding call all settle it through one `settle()`.

**2. Viewer page**
- **Source:** `plugins/deilen/src/mcp/pages/viewer/` (HTML, CSS, `scripts/*.js`, `renderers/*.entry.ts`). Settings source is in `pages/settings/`.
- **Build:** `package.json` runs `build:pages`, which calls `scripts/buildViewerHtml.mjs`, `buildSettingsHtml.mjs` and `buildRenderers.mjs`. `build:mcp` runs `buildMcpServer.mjs`.
  - esbuild inlines the page's CSS and JS into one minified file, with `/assets/*` left external (`buildViewerHtml.mjs`).
- **Outputs:** the pages land in `public/viewer.html` and `public/settings.html`. Mermaid, KaTeX and highlight.js become lazy browser modules in `public/assets/*.js`. The server bundle is `bridge/mcp-server.cjs`, and a build guard forbids renderer code in it (`.metadata/deilen/mcp-runtime.md` §1).
  - `architecture.md` and `web-ui.md` disagree about `bridge/` versus `public/`. The code and `package.json` use `public/`.
  - `public/assets/` currently holds only the three JS files. The docs mention CSS and KaTeX fonts, but the build script says none are bundled.
- **Serving:** the server binds `127.0.0.1` through `server.listen(preferred_port, "127.0.0.1")` (`httpServer.ts:142`). It finds `public/` through `pluginRoot()` (`utils/publicRoot.ts`).
  - The browser opens through `openBrowser(url)` (`renderViewer.ts:66`, `openSettings.ts:20`).
- **Data exchange:** no SSE or WebSocket. The page loads its state from an injected `__DEILEN_STATE__` object and from `GET /api/viewer`.
  - Drafts autosave as `in_progress` submissions. The final submit is a multipart `POST /api/feedback`.
  - A `POST /api/ping` heartbeat runs about every 30 s. `POST /api/close` and `/api/config` complete the set. `/assets` needs no token; every other route needs one (`.metadata/deilen/web-ui.md`).
- **Lifetime:**
  - The server is a singleton (`ensureHttpServer`) with an unref'd idle timer. It stays up while a viewer session can still submit or a collect call is waiting (`httpServer.ts:107-117`).
  - Otherwise it closes after `idle_shutdown_minutes`, 1 by default.
  - The process exits on SIGINT, SIGTERM or stdin EOF, and settles all waiters first (`server/lifecycle/registerShutdown.ts`).

**3. Storage**
- **Plugin data** is under `pluginCache("deilen")`, which is `~/.claude/plugins/deilen` or the Codex equivalent (`constants/paths.ts:6-10`).
  - `config.json` holds the user settings.
  - `runtime/sessions/<sid>/` holds `meta.json`, `viewer.md`, `feedback.json` and `images/`.
  - `SERVER_STATE_PATH` (`runtime/server.json`) is defined, but my grep found no use of it in `src`. `storage.md` documents it as written, so the code does not match the doc.
- **`.deilen/`** in the repository holds only the project settings layer, `<projectRoot>/.deilen/config.json` (`cross-platform/DETAIL.md`, "Config scope").
- **Cleanup:**
  - After the model receives the feedback, `clearCollectedFeedback` removes `feedback.json` and `images/`. It keeps `meta.json` and `viewer.md` so a refresh still shows the page.
  - `pruneExpired(session_ttl_hours)` deletes old session directories at server start (`startServer.ts`). The default is 72 hours.
- **Writes:** `lib/atomicWrite.ts` does a temp file then rename. It does not use the shared `cross-platform` writer.

**4. Existing diff support**
- None. No `package.json` in the monorepo declares a diff library; the grep returned nothing.
- The only diff-related code is filid's parser for review diffs, in `plugins/filid/src/mcp/tools/reviewState/chunk/parseDiffHunks.ts` and `diff/`. It is not a viewer and not a text comparison.

**5. Shared exports** (all imported from the package root)
- **`@ogham/cross-platform`**, which has the broadest surface.
  - **(a) Paths:**
    - `pluginCache`, `hostStateRoot`, `home`, `tmp` and `cacheDir` live in `paths/state/`.
    - `projectRoot`, `tryProjectRoot`, `PROJECT_ROOT_ARG_DESCRIPTION` and `pluginRoot` live in `hostPaths/`.
    - `resolveContainedPath` is in `paths/operations/`.
    - `resolveConfigLayers`, `readConfigLayers`, `writeConfigLayer`, `mergeConfigLayers`, `buildConfigScopeState` and `resolveInitialConfigScope` live in `configScope/`.
  - **(b) Writing files:**
    - `writeFileAtomicallySync`, `ensureDirectorySync`, `removeFileIfExistsSync` and `withFileLockSync` live in `filesystem/`.
    - `assertNoSymlinkDescendantsSync` is in `filesystem/safety/`.
  - **(d) Browser:**
    - `openBrowser` and `NO_BROWSER_ENV` are in `launcher/openBrowser.ts`.
    - It runs `open` on macOS, `cmd.exe /c start "" url` on Windows and `xdg-open` otherwise, detached. Setting `OGHAM_NO_BROWSER` to any value suppresses it.
- **`@ogham/http-kit`**, defined under `shared/http-kit/src/`.
  - **(c) Server and guard:**
    - `inspectRequest` checks loopback host, then token, then POST origin and content type.
    - `generateToken` and `verifyToken` handle the session token.
    - `parseBody` and `MAX_BODY_BYTES` handle bodies, with `RequestTooLargeError` and `describeBodyError` for rejections.
    - `escapeJsonForHtml` and `sendJson` complete the set.
  - The package does not start the server. deilen calls `node:http` `createServer` itself (`httpServer.ts:1`).
- **`@ogham/session-finalizer`**, defined under `shared/session-finalizer/src/operations/`.
  - **(e) Shutdown:** `registerShutdownFinalizer` and `runFinalizer`.
  - deilen does not use it. It has its own `registerShutdown.ts`. cennad, filid and maencof use the shared runtime or an equivalent.
  - The package has no `DETAIL.md`, only `INTENT.md`.
- **`@ogham/agent-artifacts`** manages rule documents, instruction sections and MCP registration for Claude and Codex. Its entry point is `src/index.ts`.
  - It has nothing for (a) to (e). `resolveProjectTargets` and `resolveUserTargets` resolve artifact targets, not general paths.
  - deilen does not depend on it.

**6. Host parity**
- On Claude, the project root is `process.cwd()`. On Codex, the server runs from the plugin directory and cannot see the workspace (`cross-platform/src/hostPaths/projectRoot.ts`).
- Project-scoped tools therefore take an optional `project_root`. Without it on Codex, `tryProjectRoot` returns null, and the project settings layer switches off (`configLayers.ts`).
- State root is `~/.claude` or `~/.codex`, chosen through the shared host registry (`paths/state/hostStateRoot.ts`).
- Browser opening has no host-specific branch. It depends only on the operating system.
- Tool naming under Codex: unknown. deilen's `.metadata` docs do not mention Codex.

**7. Settings pages**
- Both plugins have one. deilen's is `pages/settings/` (`index.html`, `scripts/app.js`, `scripts/scopeDocument.js`). seiri's is `plugins/seiri/src/mcp/pages/settings/`.
- Shared contract (`cross-platform/DETAIL.md`, "설정 페이지 계약"):
  - `GET` and `POST /api/config`, with the POST body `{scope, config}`.
  - A user/project scope toggle with `name="config_scope"`.
  - A two-line hint showing what the layer means and its absolute path.
  - The server does the merging.
- deilen's DETAIL.md says its page is the reference implementation, with per-field `data-config-path` and `data-scope-state` (own, inherited or overridden).
- seiri's page is a single dial with no merged document, and the project layer is a committed decision with no clear button.
- Build difference: deilen uses `scripts/buildSettingsHtml.mjs`, and seiri uses `scripts/build-settings-html.mjs`.

Evidence: `plugins/deilen/src/mcp/server/lifecycle/createServer.ts`, `.../registerShutdown.ts`, `.../startServer.ts`, `plugins/deilen/src/mcp/httpServer/httpServer.ts`, `.../routing/guardRequest.ts`, `plugins/deilen/src/mcp/tools/collectFeedback/operations/buildFeedbackContent.ts`, `plugins/deilen/src/constants/paths.ts`, `plugins/deilen/scripts/buildViewerHtml.mjs`, `plugins/deilen/scripts/buildRenderers.mjs`, `shared/cross-platform/src/launcher/openBrowser.ts`, `shared/cross-platform/src/hostPaths/projectRoot.ts`, `shared/http-kit/src/index.ts`, `shared/session-finalizer/src/index.ts`, `.metadata/deilen/*.md`, `shared/cross-platform/DETAIL.md`. All are under `/Users/Vincent/Workspace/ogham/`.

Not covered:
- I did not read `.mcp.json`; it is sandbox-blocked.
- I did not read `bridge/`, `public/` or `dist/`, except to list `public/` and `bridge/`.
- I did not read `rendering.md`, `skills.md` or `spec.md` in `.metadata/deilen/`.
- I did not read the deilen settings `app.js`, seiri's settings page code or seiri's settings route.
- The tool-naming mapping in `createServer.ts` was only partly read, and I found no documentation of how Codex names the tools.
- The shared writers' `src` was not opened; only the index and DETAIL files were read.
