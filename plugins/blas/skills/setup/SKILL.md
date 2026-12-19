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

**Phase 1 — settings page.** Call `mcp__plugin_blas_tools__settings({ action: "open", project_root: "<absolute-path>", wait_seconds: 300 })`. It blocks until the user acts. Dispatch on the reply's `status`, same response:

- `saved` — report `summary` in a line or two: scope, level, tastes, and each action in `summary.policy.outcomes`. When `summary.policy.otherScope` is present, say the file was removed from that scope. When `summary.policy.applied` is false, say the save did not land and why.
- `pending` — call once more. If still pending, surface `url` and stop.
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
