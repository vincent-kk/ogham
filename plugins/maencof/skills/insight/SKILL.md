---
name: insight
user-invocable: false
description: 'Checks related knowledge before automatic insight capture, cites insights that settle decisions, and manages capture settings, recent records and insight lifespan. Use when preserving a new insight, tuning capture, or keeping or restoring a sleeping insight; use organize for consolidation.'
argument-hint: '[--recent] [--stats] [--sensitivity high|medium|low] [--enable|--disable] [--lifecycle [off|shadow|active]] [--ttl N] [--keep PATH] [--restore PATH]'
version: '1.2.0'
complexity: simple
context_layers: []
orchestrator: insight skill
plugin: maencof
---

# /maencof:insight

<!-- ogham-mcp-tools:maencof -->

Manage the auto-insight capture system.

## Capture Workflow

Load the Capture section of [insight-lifecycle.md](../.shared/insight-lifecycle.md) when an insight is detected. Read likely existing accounts before deciding whether the claim adds information. Skip duplicates; preserve novel conditions, exceptions and evidence through `mcp__plugin_maencof_tools__capture_insight`. Configuration and category gates apply before any automatic write. Consolidation belongs to `organize --insights`; `reflect --insights` previews its assessment.

## Citation Workflow

Load the Cite section of the same reference when an insight you read settles a decision. Citations are what keep a useful insight in search results.

## When to Use This Skill

- Check the current auto-insight capture status (enabled/disabled, sensitivity)
- View recently captured insights from the current session or vault
- Adjust capture sensitivity (high/medium/low)
- Enable or disable auto-insight capture
- Set the maximum number of captures per session
- See which insights are sleeping, protect one, or bring one back

## Options

### --recent

Show pending notifications and a bounded sample of stored auto-captured insights. Pending notifications can include earlier sessions and are not an unprocessed-work ledger.

1. Read `.maencof-meta/pending-insight-notification.json` for unconsumed capture notifications; missing means empty, not no stored insights.
2. Use `mcp__plugin_maencof_tools__kg_search` with `seed: ["auto-insight"]`, `max_results: 10` and `include_dormant: true`, then `mcp__plugin_maencof_tools__read` to confirm creation dates when needed.
3. Label the search results as a ranked sample, not vault-wide chronological order. Show path, title, layer and verified date. For a complete consolidation preview, use `organize --insights` and its paginated inventory.

#### Cross-event handoff semantics

`pending-insight-notification.json` carries captured insights across the boundary between the turn that captured them (MCP `capture_insight` call) and the turn that surfaces them:

- **Turn N** — `capture_insight` writes/appends the insight payload to `pending-insight-notification.json`.
- **Turn N+1, UserPromptSubmit** — the `insight-injector` hook is NOT the consumer. It only reads `config.category_filter` to render the `allowed-categories` banner; it does not inspect or mutate the pending file.
- **Turn N+1, SessionStart (or next session's SessionStart if the session ended before the consumer ran)** — `session-start.ts` reads the pending notifications, surfaces them to Claude via `hookSpecificOutput.additionalContext` ("💡 지난 세션에서 … 자동 캡처했습니다"), and deletes the file.

A crash between capture (turn N) and consumption leaves the file intact; the next session's SessionStart will pick it up. There is no TTL — the file is one-shot and self-cleaning.

### --stats

Show auto-insight capture statistics.

1. Read `.maencof-meta/auto-insight-stats.json`
2. Display: total captured, L2 direct, L5 captured, L5→L2 promoted, L5 archived
3. Calculate precision estimate: promoted / (promoted + archived) if denominator > 0

### --lifecycle [off|shadow|active]

Show how auto-captured L2 insights age, or set the mode first when one is given.

| Mode     | Citations | Search results                                          |
| -------- | --------- | ------------------------------------------------------- |
| `off`    | refused   | unchanged; default                                      |
| `shadow` | recorded  | unchanged; only computes which insights would sleep     |
| `active` | recorded  | `kg_search` and `kg_context` withhold sleeping insights |

1. When a mode is given, write it to `lifecycle.mode` as described in Configuration Updates.
2. Call `mcp__plugin_maencof_tools__insight_lifecycle` with `action: "status"`. Show the mode, `clock`, `ttl`, `counts` and the `asleep` list. An insight sleeps when `ttl` contributing citations pass across the vault without one of its own.
3. In `shadow`, report whether the vault is ready for `active`: `clock` has reached 100, and at least 16 of the 20 `recentContributions` name options that were really considered. Show the sample and let the user judge it; you cannot verify your own citations. If `citations` stays near zero in regular use, advise against `active` until citing works.
4. In `active`, report `reawakenedRatio`. Above 0.1, too many useful insights are sleeping: suggest a larger `ttl` or `shadow`. The ratio covers the whole log, including the time spent in `shadow`.

### --keep PATH, --restore PATH

Call `mcp__plugin_maencof_tools__insight_lifecycle` with `action: "keep"` or `"restore"` and the vault-relative path, then report the returned status.

- `keep` protects the insight from sleeping, whatever its lifespan, and also brings back one that lost a conflict.
- `restore` returns a sleeping, rejected or kept insight to an ordinary full lifespan. It is also how a `keep` is released.

### Configuration Updates

| Option               | Config key                 | Value                |
| -------------------- | -------------------------- | -------------------- |
| `--sensitivity LEVEL` | `sensitivity` | `high`, `medium`, or `low` |
| `--enable`           | `enabled`                  | `true`               |
| `--disable`          | `enabled`                  | `false`              |
| `--max <N>`          | `max_captures_per_session` | positive integer `N` |
| `--lifecycle MODE`   | `lifecycle.mode`           | `off`, `shadow`, or `active` |
| `--ttl <N>`          | `lifecycle.ttl`            | positive integer `N`; default 200 |

For any row, read `.maencof-meta/insight-config.json`, update the selected key, keep every other key, write the config, and confirm the applied value.

### --category <principle|refuted|ephemeral> --accept|--reject

Control the per-category capture allowlist (`config.category_filter`). Orthogonal to `sensitivity` — both filters are combined with **AND** semantics (e.g., `sensitivity=high` still rejects `ephemeral_candidate` when `category_filter.ephemeral_candidate=false`).

Field mapping:

| `--category` argument | `config.category_filter` key | Default                                                                    |
| --------------------- | ---------------------------- | -------------------------------------------------------------------------- |
| `principle`           | `principle`                  | `accept` (true) — principle/premise insights, long-term preservation value |
| `refuted`             | `refuted_premise`            | `reject` (false) — premises rejected in Socratic Phase 2.5.b               |
| `ephemeral`           | `ephemeral_candidate`        | `reject` (false) — ToT discarded candidates, intermediate outputs          |

Procedure:

1. Read config, set `category_filter.<key> = (--accept ? true : false)`, write config
2. Confirm: "Category {key} set to {accept|reject}."

**Live status.** Active filtering is enforced at capture time by the `capture_insight` MCP tool. When `config.category_filter.<key> = false`, matching `capture_insight` calls are rejected with an explanatory error (see `src/mcp/tools/maencofCaptureInsight/maencofCaptureInsight.ts`). The `insight-injector` hook surfaces the current `allowed-categories` list to Claude each turn for transparency, but does not drop injections itself.

## Default (no options)

Show current status in this order:

1. enabled / disabled
2. sensitivity (high / medium / low)
3. session captures / max captures
4. `category_filter` current values (principle, refuted_premise, ephemeral_candidate)
5. `lifecycle` mode and ttl

## Available MCP Tools

| Tool                                   | Purpose                                                         |
| -------------------------------------- | --------------------------------------------------------------- |
| `mcp__plugin_maencof_tools__kg_search` | Find related knowledge or a bounded auto-insight sample |
| `mcp__plugin_maencof_tools__read` | Verify complete claims and capture dates |
| `mcp__plugin_maencof_tools__capture_insight` | Record novel automatic insights with capture-time gates |
| `mcp__plugin_maencof_tools__cite_insight` | Record that an insight settled a decision and what it ruled out |
| `mcp__plugin_maencof_tools__insight_lifecycle` | Report lifespans; keep, restore or reject an insight on the user's decision |

> Note: Config file operations (`.maencof-meta/insight-config.json`, `.maencof-meta/auto-insight-stats.json`, `.maencof-meta/pending-insight-notification.json`) use filesystem Read/Write tools, not maencof MCP tools. `.maencof-meta/insight-events.ndjson` is the exception: only maencof tools write it, because a file rewrite can erase events another session is appending.

## Error Handling

- **insight-config.json missing**: treat as default config (enabled: true, sensitivity: medium, max_captures_per_session: 10, lifecycle: off with ttl 200)
- **auto-insight-stats.json missing**: display zeros for all stats
- **pending-insight-notification.json missing**: treat as empty (no pending captures)
- **Invalid sensitivity value**: "Valid sensitivity values are high, medium, low."
- **Lifecycle is off**: `cite_insight`, `--keep` and `--restore` record nothing. Offer `--lifecycle shadow`.
- **Capture disabled**: while `enabled` is false, session start omits the citation guidance too, and only skills that load the Cite section still cite. Expect the clock to slow down.
- **Invalid --max value**: "Maximum captures must be a positive integer (>= 1)."
