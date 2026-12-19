Answer: No existing plugin or rule covers prose or AI-writing style. The closest fit is prawf, which is markdown-only: skills and agents, no MCP server, no hooks, and no source or tests. A "writing style rule" could reuse seiri's rule-deployment mechanism, but that is a design decision I did not settle.

**1. Surface matrix** (counts from `ls` of each plugin directory; MCP tool counts from `README.md` unless stated)

| Plugin | Skills | Agents | Hooks (events in `hooks/hooks.json`) | MCP tools |
|---|---|---|---|---|
| atlassian | 5 | 3 | none | 5 |
| cennad | 5 | 1 | SessionStart, UserPromptSubmit | 3 |
| deilen | 2 | 0 | none | 4 |
| entrez | 4 | 1 | none | unknown |
| filid | 12 | 0 | PreToolUse, SessionStart, UserPromptSubmit | 5 |
| imbas | 9 | 3 | none | 9 |
| maencof | 26 | 5 | PostToolUse, PreToolUse, SessionStart, UserPromptSubmit | 18 |
| maencof-lens | 3 | 1 | SessionStart | 5 |
| prawf | 4 | 10 | none | 0 |
| r-statistics | 6 | 3 | none | unknown |
| seiri | 17 | 0 | PostToolUse, PreToolUse, SessionStart, UserPromptSubmit | unknown |

- No plugin has an `output-styles/` or `commands/` directory. The root `/Users/Vincent/Workspace/ogham/commands/` is empty.
- seiri, filid and maencof deploy rules through `templates/`. Only seiri, filid and maencof have a `.claude-plugin`-adjacent `hooks.json` at the plugin root.
- prawf is the only skills-and-agents plugin with no MCP server and no hooks. Its `INTENT.md` says "순수 마크다운 — MCP 서버·hook·코드 빌드·런타임 의존성 0". Its `package.json` has only version and `build:compile-plugin` scripts, and its `files` list is agents, skills, manifests and README.
- deilen is the smallest MCP plugin, with 2 skills and 4 tools.

**2. Plugin compiler**
- Location: `/Users/Vincent/Workspace/ogham/tools/plugin-compiler`. It runs through `tsx` with no dist, via root `yarn plugin:adapters` and `plugin:adapters:check`.
- It reads each plugin's Claude files and never writes them: `.claude-plugin/**`, `.mcp.json`, `skills/`, `agents/`, `hooks/` (`tools/plugin-compiler/DETAIL.md`).
- It generates plugin-root `plugin.json`, `mcp_config.json`, `hooks.json`, `.codex-plugin/**` (including a copy of the skill tree), and the root `.agents/plugins/marketplace.json`.
- The playbook states the steps for a new plugin: finish the Claude files, add an entry to root `.claude-plugin/marketplace.json`, run `yarn plugin:adapters`, commit the generated files (`.metadata/plugin-compiler/migration-playbook.md:47`).
- The new plugin's `package.json` follows prawf's pattern: `@ogham/<name>`, scripts `version:sync` (`scripts/injectVersion.mjs`) and `build:compile-plugin`. Workspaces are `plugins/*` (root `package.json`).
- Root `package.json` has a per-plugin script alias (`"prawf": "yarn workspace @ogham/prawf"`). The pure-markdown plugin skips the typecheck list (`scripts/typecheckAll.mjs:50`) and the vitest projects (`vitest.config.ts:5-22`).
- `.github/workflows/ci.yml` path filters list only the five hook plugins. `scripts/__tests__/ciCommittedArtifacts.test.mjs:9` has a matching `HOOK_PLUGINS` list. A markdown-only plugin needs neither.
- `ciTriggerCoverage.test.ts` pins that CI triggers cover adapter files.
- Per `CLAUDE.md`, `bridge/` and `public/` are committed only in a version-bump commit. Adapters go in their own build commit (`AGENTS.md:4`).

**3. Rule deployment**
- seiri rule sources are in `plugins/seiri/templates/rules/*.md` plus `manifest.json`. Each entry has an id, title, description and a `templateHash`. `yarn build:rules` (`scripts/sync-rule-hashes.mjs`) injects the hash. The templates must stay LF and unformatted, which is why `.prettierignore` and `.gitattributes` exclude them.
- filid has the same structure under `plugins/filid/templates/rules/` (`README.md:44-50`).
- The `/seiri:setup` skill opens a settings page through the `settings` MCP tool. It previews a diff and writes only after you confirm (`plugins/seiri/skills/setup/SKILL.md`). Claude receives `<repoRoot>/.claude/rules/<file>`, and Codex receives a marker section in `AGENTS*.md` (`plugins/seiri/src/DETAIL.md:12-13`).
- The writer is `shared/agent-artifacts`.
- Budgets in `plugins/seiri/src/constants/budgets.ts`: `SKILL_MAX_BYTES` 4096, `PERSIST_DIRECTIVES_MAX_BYTES` 10240, `RULE_MAX_LINES` 200. `size.test.ts` enforces them.
- seiri hooks do not inject rule bodies. SessionStart injects an election line, a chain line, and a rule summary of names and status only. UserPromptSubmit injects a per-turn entry line or a progress line (`plugins/seiri/src/hooks/DETAIL.md:16-17,38`).
- A "writing style rule" could be a new rules template deployed this way. Every seiri rule is opt-in with no required rules (`manifest.json` `_comment`). Reusing it would mean adding a rule to seiri or giving a new plugin its own `templates/rules` and hash script. That is a design decision, so I stopped here.

**4. Skill conventions**
- Frontmatter order is name, user-invocable, disable-model-invocation, description, argument-hint, version, complexity, plugin-specific keys, plugin. `scripts/formatSkillFrontmatter.mjs` enforces it, and `skills:format:frontmatter:check` verifies it.
- Skills are written in English. Korean appears only in a few skills (for example `imbas/skills/refine`, `entrez/skills/query`).
- Size limits are seiri-specific: 4096 bytes per `SKILL.md`. I found no repo-wide byte test.
- `references/` or a sibling `reference.md` is common: prawf's peer-review has `orchestration.md` and `templates.md`, seiri's explain has `reference.md`, and deilen's preview has `references/`.
- MCP references in skills and agents use the full name `mcp__plugin_<plugin>_tools__<tool>` (`CLAUDE.md`). The compiler lints these (`lint/__tests__/lintMcpToolReferences.test.ts`).
- `plugin.json` must not have an `agents` field, because agents are auto-discovered.

**5. Shared packages** (`/Users/Vincent/Workspace/ogham/shared/`)
- `cross-platform`: OS path, file system and process compatibility layer.
- `agent-artifacts`: plans and applies rule documents, instruction blocks and MCP registration for Claude and Codex.
- `http-kit`: local HTTP request guards for the loopback viewers.
- `session-finalizer`: MCP server shutdown and session-end completion runtime.
- `mcp-servers/yt-dlp-mcp` is a separate workspace and not a shared package.

**6. Overlap:** none for writing style, prose quality, tone, "humaniz" or "AI-sounding". Grep hits were unrelated: statistical "slope", and "sycophantic" in cennad crosscheck. `seiri/skills/explain` and the `seiri_documents` rule concern documents, not AI-sounding prose. I did not read their bodies.

**7. Adding-a-plugin checklist:** only the playbook line above, `.metadata/plugin-compiler/migration-playbook.md:47`. `AGENTS.md` and `README.md` have no step list. Per `CLAUDE.md`, start from a plugin's `INTENT.md`; prawf's `INTENT.md` is the template for a markdown-only plugin.

Evidence: all paths are under `/Users/Vincent/Workspace/ogham/`.

Not covered:
- MCP tool counts for seiri, entrez and r-statistics. `.mcp.json` is unreadable in the sandbox, and `README.md` does not list them.
- Bodies of seiri `explain` and `seiri_documents`.
- The full `ci.yml` and the `ciPlan` logic for markdown-only plugins.
- `.metadata/prawf` and the rest of the playbook.
