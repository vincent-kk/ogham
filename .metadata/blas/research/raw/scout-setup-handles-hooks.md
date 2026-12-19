Answer: seiri, filid and cennad all keep intervention and rule selection as stored settings, and none of them varies skill text by setting. Only hook-injected lines change per level. The settings pages, filid's setup behavior beyond Phase 1, and cennad's hook byte budget were not fully read (see Not covered). All paths below are under `/Users/Vincent/Workspace/ogham/plugins/`.

**1. Setup flow**
- **seiri:** `seiri/skills/setup/SKILL.md` calls `mcp__plugin_seiri_tools__settings({action:"open", wait_seconds:300})`, which blocks on a local settings page. It then dispatches on `saved`, `pending` or `closed`. The page seats a dial and a rule checklist, and it shows a diff before anything is written.
- **seiri headless fallback:** the tool actions are `status`, then `plan` (which returns a `revision`), then `sync` with `selections`, `resync` and that `revision`. `plan` must be confirmed first, and a stale revision is not applied (`seiri/src/mcp/tools/settings/types/settingsContract.ts:18-20`).
- **seiri writes:**
  - Rule files go to the host rule channel (`.claude/rules/` for Claude, an owned section of `AGENTS*.md` for Codex), in the project or user layer (`seiri/src/core/ruleDocs/DETAIL.md`).
  - The dial goes to `.seiri/config.json` (project) or `<hostStateRoot>/plugins/seiri/config.json` (user).
  - A rule left out of `selections` is deleted.
  - Deployment state is not mirrored in config.
- **filid:** `filid/skills/setup/SKILL.md:50-55` runs `project_setup` actions `init`, `rules-status`, then `settings` (the settings page). Headless it uses `rules-manifest`, `rules-status` and `rules-sync`. All four filid rules are `required:true`, so they have no checkbox (`filid/templates/rules/README.md`). It also writes `.filid/config.json` (`verification.organNames`, `resolution.aliases`).
- **cennad:** `cennad/skills/setup/SKILL.md` only calls `open_settings` and relays the URL. The page collects providers, ratio, strength, keywords and defaults. Config is stored in `pluginCache('cennad')/config.json`, or the path in `CENNAD_CONFIG_PATH` (`cennad/src/hooks/shared/paths.ts:7-10`).

**2. Rule fragments** (wc -c bytes, wc -l lines)
- seiri:
  - agent-legible 1573/23
  - code-comments 3333/27
  - context-efficiency 1734/15
  - documents 6327/39
  - function-boundaries 2819/23
  - naming 1626/23
  - public-contract 2410/23
  - reuse-first 1825/25
  - structure 2082/19
  - test-validity 3229/46
- filid:
  - code-placement 3723/27
  - fractal-boundaries 11047/61
  - module-documents 6615/54
  - verification-records 3195/50
- Manifest fields in seiri: `id`, `filename`, `title`, `description`, `grounding`, `recommended`, `templateHash` (`seiri/templates/rules/manifest.json`).
- Manifest fields in filid: `required` replaces `recommended`, and there is an optional `legacyFilename` (`filid/templates/rules/README.md`).
- `grounding` is an authoring-time rationale and is never deployed.
- **templateHash:** it is the SHA-256 of the raw template bytes. It is injected by `sync-rule-hashes` and never hand-written, and `loadManifest` throws if it is missing. LF endings and a formatter exclusion keep it stable (`seiri/templates/DETAIL.md`).
- **Drift detection:** the deployed file's raw hash is compared with the template hash (`activeInSync` in `buildRuleDocsStatus.ts:49-79`). SessionStart prints `N rule(s) differ from the shipped template: … Run /seiri:setup to review.` (`hooks/setup/render/driftLine.ts`).
- **How updates reach a deployed repository:** drift is never overwritten silently. Only ids listed in `resync` are overwritten (`ruleDocs/DETAIL.md`, AC-drift-detection). In filid, `required:true` rules are auto-resynced on drift, and optional ones need an explicit `resync`.
- **Common rule structure:** `# Title`, then a `> **Precedence**: … the higher source wins. <scope>. Applies when …` line, then `## 1.`, `## 2.` … numbered sections, then `---` and `**This rule is working if:** … **This rule is wrong for you if:** …`. filid's middle two rules also carry `paths:` frontmatter.

**3. Intervention handles**
- **seiri levels:** `off` (default), `advisory`, `standard`, `strict` (`seiri/src/constants/intervention.ts`).
- **seiri storage:** precedence is runtime (`.seiri/runtime.json`, gitignored, set through the `runtime` tool's `dial` action) > project `.seiri/config.json` > user config > default (`loadIntervention.ts`).
- **seiri per level:**
  - `off` and `advisory` inject nothing, with empty stdout. `off` also skips all processing, while `advisory` keeps status-only SessionStart.
  - `standard` adds the line `Election: decide before the first edit. A behavior change to source or tests … → seiri:write-plan`, plus a one-line chain.
  - `strict` swaps in `Election[strict]: no edit before the owning skill is invoked`, plus `Posture[strict]: the workflow is not optional`.
  - The header line is `Intervention: standard`, or `(runtime; baseline: X)` when overridden (`describeDial.ts`).
- **cennad levels:** -2 subtle, -1 soft, 0 neutral, +1 active, +2 strong (`strengthLabel.ts`). The value is `intervention_strength` in config.json, default 0.
- **cennad per level:** each level swaps the stance lines (`routingStance.ts`), the per-turn nudge, and the keyword-match template. Examples:
  - -2: `Dispatch only when the user asks for a provider by name.`
  - 0: `Weigh <list> against handling it here — decide before you start.`
  - +2: `Dispatch owned work to <list>; split mixed tasks; keeping one needs a listed exception.`
  - At +2 the model must name an exception number (1 to 4) when it keeps work local.

**4. Prompt-submit nudging**
- **seiri:** `userPromptSubmit.ts` reads the dial and the actor's task binding.
  - With an active binding it injects a progress line.
  - With no binding at standard or strict it injects the entry line `No task bound. Before editing: …`.
  - Entry-line sizes are 327 bytes at standard and 656 at strict. The Election lines (571 and 625 bytes) and the chain line (248 bytes) appear at SessionStart, not per turn.
  - The stated budget is that user-prompt-submit hook bundles are capped at 16KiB (`seiri/src/DETAIL.md`, AC-hook-bundle-size).
  - The `forbiddenContent` rule means entry lines may not contain "Election".
- **cennad:** `injectDynamic.ts` emits at most 3 lines per prompt (`cennad/src/hooks/DETAIL.md`).
  - Line 1 is the call-count state.
  - Line 2 is the nudge.
  - Line 3 appears only on a keyword match: `Matched "<kw>" → /cennad:<provider> owns this. Prefer it.`
  - `matchDomain.ts` lowercases the prompt, tries each provider's comma-separated user keywords in provider order, and tries each provider's keywords in the order the user wrote them. ASCII keywords need a word-boundary match, and keywords with any non-ASCII character match as a plain substring, which is the stated reason Korean works. It uses no regex.
  - The nudge line is capped at 110 characters (`nudgeLine.test.ts:56`).
  - No total byte budget for the cennad injection was found.

**5. Prompt variation by config:** none found. The setup skills are fixed text, and I found no MCP fetch of settings and no build-time variants. Per-level variation lives only in hook strings. In the sections read, the only conditional wording is `scaffold-pr` option handling. I did not read every SKILL.md.

**6. Skill granularity**
- seiri ships 17 skills, one purpose each, named by verb or noun (`write-plan`, `trace-cause`, `verify`, …). The list is fixed in `SHIPPED_SKILLS` (`seiri/src/constants/budgets.ts`).
- The `DETAIL.md` contract at `seiri/DETAIL.md:63` states that listing a skill to the model is separate from the model actually taking part in the work.
- I found no explicit "when to split a skill" principle. The nearest is the rule that a rule should be split rather than raised past its cap.
- Frontmatter: `user-invocable: true` on all skills. Only `setup` and `scaffold-pr` (seiri), `setup` (cennad), and `setup` and `migrate` (filid) add `disable-model-invocation: true`, making them user-only. This is pinned by AC-skill-visibility.

**7. Guards**
- `seiri/src/__tests__/size.test.ts` caps each skill at 4096 bytes, each rule at 200 lines, and checks the shipped skill list.
- `seiri/src/__tests__/ruleInvariants.test.ts` checks rule structure and hash parity.
- `build:hooks` enforces bundle caps: setup 30KiB, post-tool-use 28KiB, the others 16KiB.
- seiri hook tests: `userPromptSubmit/__tests__/turnReminder.test.ts` and `setup/__tests__/setupInjection.test.ts`.
- cennad tests: `nudgeLine.test.ts`, `routingStance.test.ts`, `matchDomain.test.ts`.
- filid: `ruleDocInvariants.test.ts`.

Not covered:
- The settings page UI contents (the exact option labels) and the HTML.
- cennad's hook bundle size caps.
- The filid hooks' injected text (filid's `hooks.json` lists only PreToolUse events; I did not read it further).
- The contents of seiri's `progressLine`.
- A full audit of every SKILL.md body for conditional wording.
