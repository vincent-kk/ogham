# @ogham/maencof

A Claude Code plugin that manages your personal knowledge space with a markdown-based Knowledge Graph.

AI agents forget you between sessions. Your notes scatter across tools, your insights fade, and every conversation starts from zero. maencof solves this with a **5-Layer Knowledge Model**, **Spreading Activation search**, and **memory lifecycle management** — all built on plain markdown files you own.

---

## Installation

### Via Marketplace (Recommended)

```bash
# 1. Add the repository to your marketplace
claude plugin marketplace add https://github.com/vincent-kk/ogham

# 2. Install the plugin
claude plugin install maencof
```

All components (Skills, MCP, Agents, Hooks) register automatically. No manual configuration needed.

### For Development (Local Setup)

```bash
# From monorepo root
yarn install

# Build the plugin
cd plugins/maencof
yarn build          # TypeScript compile + bundling

# Load in Claude Code
claude --plugin-dir ./plugins/maencof
```

Building produces two outputs:

- `bridge/mcp-server.cjs` — MCP server (21 knowledge tools)
- `bridge/<host>/*.mjs` — 4 event dispatchers (session-start, user-prompt-submit, pre-tool-use, post-tool-use), each running that event's concern handlers in a single process. They are built once per host runtime: `claude` (Claude, and Antigravity through `bridge/run-agy.mjs`) and `codex`. Session finalization (record close, archiving, auto-commit) lives in the MCP server lifecycle (boot sweep + shutdown), not in a hook.

> **Performance note**: maencof registers one hook per event. The `UserPromptSubmit` dispatcher runs context injection → lifecycle actions → vault auto-commit → the insight banner sequentially in a single process — one node start per event instead of one per concern. The first prompt of a session additionally builds the context cache. The per-event timeouts in `hooks.json` are kill-switches, not expected latency, and every concern fast-fails outside a vault. The only path that runs git is the vault auto-commit, and it requires three conditions to fire: vault opt-in (`vault-commit.json::enabled=true`) + a prompt matching `/clear` (or a configured `skip_patterns` entry) + dirty vault — i.e., only when the user explicitly signals "wrap up this session", at which point a ~1–2s commit is the intended cost.

---

## How to Use

maencof skills are **LLM prompts**, not CLI commands. You invoke them in Claude Code as natural language conversations. Flags like `--fix` are hints the LLM understands, but plain language works just as well.

### Initial Setup

```
/maencof:setup
/maencof:setup --step 4
/maencof:setup --output-style
```

7-step onboarding wizard: Vault path selection → Core Identity interview → AI companion generation → Layer directory creation → initial index build → rule activation → completion summary.

`--output-style` leaves your existing companion as it is and only selects the `maencof:companion` output style in the vault's `.claude/settings.json`. Use it when a global output style overrides how your companion talks. The style has no character of its own: it follows whichever companion the vault defines. Claude Code only.

### Record Knowledge

```
/maencof:remember
/maencof:remember React Server Components 핵심 개념 정리
```

Creates a new document with automatic layer recommendation, tag extraction, frontmatter generation, and duplicate detection.

### Search Knowledge

```
/maencof:recall React 상태관리 관련 자료 찾아줘
/maencof:explore
```

- **`recall`** — Spreading Activation search across your Knowledge Graph. Activates related nodes through weighted links.
- **`explore`** — Interactive graph traversal (up to 3 rounds). Browse connections visually.

### Organize Knowledge

```
/maencof:organize
/maencof:organize --dry-run
/maencof:reflect
```

- **`organize`** — The memory-organizer agent recommends layer transitions → you confirm → it executes. `--maintenance` rewrites or splits long documents while preserving source locations.
- **Insight consolidation** — `organize --insights` previews related claims and current accounts; `--path` narrows the sources and `--apply` applies the reviewed, authorized changes. Originals and their evidence remain available. Unvalidated L5 hypotheses stay held. `reflect --insights` performs the same assessment without knowledge writes.
- **Insight reuse** — Automatic capture checks related accounts and skips unchanged claims. `recall` reads relevant syntheses with their conditions, exceptions and source links; capture settings and the bounded recent-record view remain in `insight`.
- **Insight lifespan** — Off by default. `insight --lifecycle shadow` records which auto-captured L2 insights settle decisions and shows which ones would go to sleep. `active` also withholds an insight from search after 200 contributing citations across the vault pass without one of its own. Files stay where they are, `include_dormant` finds sleeping insights again, and `insight --keep <path>` protects one.
- **`classify`** — Preview topic folders independently of tags; apply the reviewed plan with `--apply`. `--path` narrows moves while references are checked across active knowledge layers. Protected or ambiguous repairs are held.
- **`reflect`** — Analysis only, no changes. Uses the judge module to assess knowledge health.

### Health Check

```
/maencof:checkup --quick
/maencof:checkup
/maencof:checkup --fix
```

- **`checkup --quick`** — Lightweight read-only status check (index freshness, stale ratio, sub-layer distribution). Absorbs the former `maencof-diagnose` skill.
- **`checkup`** — 7 diagnostics + auto-fix: orphan documents, stale entries, broken links, layer violations, duplicates, frontmatter issues, auto-insight system health.

### Index Management

```
/maencof:build
/maencof:build --force --reset-cache
```

- **`build`** — Auto-selects full or incremental mode based on index state. Pass `--force` for an unconditional full rebuild, or `--force --reset-cache` to discard the `.maencof/` cache entirely before rebuilding (recovery / migration mode; absorbs the former `maencof-rebuild` skill).

### External Data Ingestion

```
/maencof:ingest https://example.com/article
/maencof:connect github
/maencof:mcp-setup
```

- **`ingest`** — Converts URLs, GitHub issues, or raw text into knowledge documents.
- **`connect`** — Registers external data sources (GitHub, Jira, Slack, Notion).
- **`mcp-setup`** — Installs external MCP servers for expanded connectivity.

### Plugin Management

```
/maencof:manage
```

View skill/agent activation status and manage lifecycle operations.

### Environment Configuration

```
/maencof:configure
/maencof:bridge slack
```

- `configure` — Unified entry point for project configuration (MCP, skills, agents, rules, CLAUDE.md).
- `bridge` — End-to-end external service integration: install MCP + register data source + generate workflow skill.
- `instruct` — Safely edit CLAUDE.md with backup and @import splitting.
- `rule` — Create, edit, or remove behavioral rules.
- `lifecycle` — Register dynamic hook actions (echo/remind) triggered by lifecycle events.

---

## 5-Layer Knowledge Model

maencof organizes knowledge into five layers with distinct decay rates for Spreading Activation (SA):

| Layer | Name               | Directory      | SA Decay | Purpose                                 |
| ----- | ------------------ | -------------- | -------- | --------------------------------------- |
| L1    | Core Identity Hub  | `01_Core/`     | 0.5      | Who you are — protected, rarely changes |
| L2    | Derived Knowledge  | `02_Derived/`  | 0.7      | Internalized insights and skills        |
| L3    | External Reference | `03_External/` | 0.8      | Bookmarks, citations, external sources  |
| L4    | Action Memory      | `04_Action/`   | 0.9      | Volatile task notes, session context    |
| L5    | Context            | `05_Context/`  | 0.45     | Flat unclassified inbox awaiting triage |

**The decay factor is a multiplier on outgoing activation (`A[j] = A[i] · W[i,j] · d`), so a higher value spreads wider.** The axis is U-shaped, not monotonic: core identity (0.5) and the unclassified inbox (0.45) both stay narrow, while external reference and action memory (0.8–0.9) carry activation outward. A document marked `hub: true` overrides its layer with 0.95 — hubs are meant to bridge.

**Cross-layer hubs are an attribute, not a layer.** Any L1–L4 document can carry `hub: true` with `hub_kind` and `purpose`; it forms `CROSS_LAYER` edges to every tag-overlapping node regardless of layer.

**Link direction rules:** Links flow downward (L1→L2→L3→L4) by default. Upward links (e.g., L3→L1) require explicit justification and are flagged during `organize`.

---

## What Runs Automatically

With the plugin active, these run **without user intervention**:

| When                     | What                                                     | Why                                                                                                     |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Session starts           | Loads Vault context + index + personal-context awareness | Agent knows your knowledge — and, in companion sessions, your recent state/topics — from the first turn |
| Writing/editing a file   | Layer guard check                                        | Prevents unauthorized L1 modifications                                                                  |
| After maencof write      | Activity log recording                                   | Tracks vault writes (create/update/move/delete) for change history                                      |
| On every user prompt     | Context-injection chain + session activity touch         | Loads turn context, fires registered actions, captures insights, gates vault commits, records activity  |
| MCP server boot/shutdown | Session finalization (sweep + cleanup + auto-commit)     | Closes session records, prunes expired entries, archives expired L4 docs, commits the vault (opt-in)    |

When a block occurs, a message explaining the reason is displayed. No action needed.

---

## Personal Context (Subtle Care)

Alongside vault knowledge, maencof keeps a small **personal context** — transient states (mood, health, situation) and recent personal topics (plans, concerns, relationships) — in `.maencof-meta/personal-context.json`:

- **Captured silently** during conversation by the companion (`capture_personal_context` MCP tool). No banners, no notifications.
- **Injected once per session** (companion sessions only) as a `<personal-context>` block right after the companion identity — care surfaces as tone, never as "I've been tracking you".
- **Self-limiting**: states expire (default 14 days) unless reinforced; topics rotate (20 kept). A trait that keeps getting reinforced belongs in L1 identity, not here.
- **User-owned**: inspect, resolve, or disable anytime with `/maencof:personal-status`. The file is intentionally invisible to `recall`/`explore` searches.

---

## Skills Reference

| Skill                      | Category | What it does                                                                                         |
| -------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `/maencof:setup`           | Setup    | 7-step onboarding wizard                                                                             |
| `/maencof:remember`        | Core     | Record new knowledge (auto-layer, tags, dedup)                                                       |
| `/maencof:recall`          | Core     | Spreading Activation search                                                                          |
| `/maencof:explore`         | Core     | Interactive graph traversal (up to 3 rounds)                                                         |
| `/maencof:organize`        | Core     | Agent-guided document reorganization                                                                 |
| `/maencof:classify` | Core | Preview/apply topic directories with reference preservation |
| `/maencof:reflect`         | Core     | Read-only knowledge health analysis                                                                  |
| `/maencof:build`           | Index    | Build index (auto full/incremental; `--force` for rebuild, `--force --reset-cache` to discard cache) |
| `/maencof:checkup`         | Health   | 7 diagnostics + auto-fix; `--quick` for lightweight status check (absorbs former `maencof-diagnose`) |
| `/maencof:cleanup`         | Health   | Vault document deletion and CLAUDE.md cleanup                                                        |
| `/maencof:ingest`          | Advanced | Import from URL, GitHub, or text                                                                     |
| `/maencof:connect`         | Advanced | Register external data sources                                                                       |
| `/maencof:mcp-setup`       | Advanced | Install external MCP servers                                                                         |
| `/maencof:manage`          | Advanced | Skill/agent activation and lifecycle management                                                      |
| `/maencof:personal-status` | Advanced | View/resolve/toggle the personal context (states + recent topics)                                    |
| `/maencof:insight`         | Advanced | Auto-insight capture management                                                                      |
| `/maencof:changelog`       | Advanced | Self-change daily changelog recorder                                                                 |
| `/maencof:migrate`         | Advanced | Vault architecture migration                                                                         |
| `/maencof:configure`       | Config   | Unified environment configuration entry point                                                        |
| `/maencof:bridge`          | Config   | MCP install + register + workflow skill in one                                                       |
| `/maencof:craft-dashboard` | Config   | Generate or update a personal vault dashboard from an interview                                      |
| `/maencof:instruct`        | Config   | CLAUDE.md management                                                                                 |
| `/maencof:rule`            | Config   | Behavioral rule management                                                                           |
| `/maencof:lifecycle`       | Config   | Lifecycle action management                                                                          |

---

## Vault Auto-Commit Policy

The vault committer can automatically commit vault changes when the user types `/clear` (hook path) and at MCP server boot, wrapping up the previous session (boot-sweep path). The feature is **opt-in only** — it activates only when `.maencof-meta/vault-commit.json` contains `{"enabled": true}`.

When enabled, the committer invokes `git commit --no-verify`, bypassing your repository's pre-commit hooks for these automatic commits. This is an explicit, documented exception to the general "never skip hooks" principle:

- **Why** — If a user pre-commit hook writes to or reads from the vault directories, running it as part of a vault auto-commit creates a recursion loop (hook modifies vault → vault-committer runs → pre-commit runs again → …). `--no-verify` breaks that loop.
- **Who is affected** — Only vault auto-commits produced by this hook. Your own `git commit` invocations, CI commits, and any other committer continue to run pre-commit hooks normally.
- **How to opt out** — Set `"enabled": false` (or delete the file) in `.maencof-meta/vault-commit.json`. No vault auto-commits will be produced. Your pre-commit hooks remain untouched regardless.
- **Customizing prompt triggers** — Add a `skip_patterns` array (regex sources) to the same config file. The default is `/clear` only; extending the list lets you wire additional trigger prompts without touching source.

See `src/hooks/vault-committer/DETAIL.md` for the full contract and the v0.4.0 roadmap item that will revisit this policy once a loop-detector implementation is available.

---

## Key Rules

Core rules enforced by maencof:

| Rule              | Threshold                                        | Enforcement        |
| ----------------- | ------------------------------------------------ | ------------------ |
| L1 protection     | Core Identity documents are read-only by default | Hook (auto-block)  |
| Frontmatter       | YAML frontmatter required on all documents       | MCP validation     |
| Naming convention | `kebab-case.md`, layer prefix matching directory | MCP validation     |
| Layer structure   | 5-layer directory hierarchy must be maintained   | MCP + agent        |
| Link integrity    | No broken links, no orphan documents             | Checkup diagnostic |

---

## Development

```bash
yarn dev            # TypeScript watch mode
yarn test           # Vitest watch
yarn test:run       # Single run
yarn typecheck      # Type checking only
yarn build          # tsc + esbuild (MCP + hooks)
```

### Tech Stack

TypeScript 5.7, @modelcontextprotocol/sdk, fast-glob, esbuild, Vitest, Zod

---

## Documentation

For technical details, see the [`.metadata/maencof/`](../../.metadata/maencof/) directory at the monorepo root:

| Document Set                                                                                                                             | Content                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Claude-Code-Plugin-Design](../../.metadata/maencof/Claude-Code-Plugin-Design/) (26 docs)                                                | Plugin architecture, knowledge layers, search engine, modules, lifecycle, onboarding |
| [Tree-Graph-Hybrid-Knowledge-Architecture](../../.metadata/maencof/Tree-Graph-Hybrid-Knowledge-Architecture-Research-Proposal/) (6 docs) | Research background, dual structure design, theoretical foundation, layered model    |
| [TOOL/Markdown-Graph-Knowledge-Discovery-Algorithm](../../.metadata/maencof/TOOL/Markdown-Graph-Knowledge-Discovery-Algorithm/)          | Knowledge graph indexing, cycle detection, Spreading Activation model                |
| [TOOL/Markdown-Knowledge-Graph-Search-Engine](../../.metadata/maencof/TOOL/Markdown-Knowledge-Graph-Search-Engine/)                      | System components, data flow, metadata strategy, search implementation               |

[한국어 문서 (README-ko_kr.md)](./README-ko_kr.md)도 제공됩니다.

---

## License

MIT
