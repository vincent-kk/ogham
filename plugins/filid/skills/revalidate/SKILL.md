---
name: revalidate
user-invocable: true
description: 'Re-measure the post-correction delta against the recorded resolve baseline, judge every rejection justification, and issue the final PASS or FAIL. Use after resolve corrections are committed.'
argument-hint: '[--base REF]'
version: '1.2.0'
complexity: complex
plugin: filid
---

# revalidate — Delta Re-measurement and Final Verdict

<!-- ogham-mcp-tools:filid -->

Run this skill as one continuous operation. Do not ask whether to continue between steps. Yield only for an unrecoverable state error or after the terminal verdict.

This is the only stage that decides whether the review cycle closed. It re-measures rather than trusting `resolve` — an accepted item is resolved when the evidence moved, not when someone said it was applied.

## References

Resolve files relative to this `SKILL.md`:

- `reference.md` — status derivation matrix, `re-validate.md` template, constitutionality rules for rejections, PR comment format (§4).

## Step 0 — Facts bootstrap

Run the [facts bootstrap](../.shared/facts-bootstrap.md) for `PROJECT_ROOT`, then continue to Step 1 in the same turn. Pass `FILID_PLUGIN_ROOT` = `${CLAUDE_PLUGIN_ROOT}` and `FILID_SKILL_DIR` = `<skill-directory>` to it: some hosts write the plugin's absolute directory into the first when they load this skill, `<skill-directory>` is this skill's own directory, and the bootstrap resolves the extractor from those values.

## Step 1 — Locate the state and baseline

```text
mcp__plugin_filid_tools__review_state({
  action: "checkpoint",
  projectRoot: PROJECT_ROOT,
  branchName: BRANCH,
  baseRef: BASE_REF
})
```

Use `data.reviewDirectory` as `REVIEW_DIR`; never derive a directory name. `missing` aborts. `stale` carrying `review-source-hash-stale` is expected here — corrections moved the source — and is not an error at this stage; any other `stale` diagnostic follows its own `nextAction` instead.

Read both `REVIEW_DIR/justifications.md` and `REVIEW_DIR/fix-requests.md`. The absence of `justifications.md` means `resolve` never ran; report that and end. Take `resolve_commit_sha` from the `justifications.md` frontmatter.

Parse every canonical FIX ID under `## Accepted`, then parse the canonical fix-request blocks and their Severity, Category, Path, Rule, Claim, Evidence, Consequence, and Recommended Action fields. Join each accepted FIX ID to exactly one canonical fix request to reconstruct the complete original finding payload. An accepted ID that is missing, duplicated in either artifact, matches zero or multiple requests, or has any required field missing is `inconclusive`. Do not re-measure that item, and in particular do not spawn a non-FCA verifier for it.

## Step 2 — Extract the delta

```text
git diff --name-only <resolve_commit_sha>..HEAD
```

An empty delta with accepted items present is a finding, not a pass: it means nothing was applied. Record every successfully joined accepted item as `unapplied`; retain any Step 1 join failure as `inconclusive`. Continue to Step 4 so the rejections are still judged.

## Step 3 — Re-measure the accepted items

For each accepted item whose Step 1 join succeeded, re-run the measurement that produced the original finding, scoped to the item's owning fractal. Before the first `validate` at each scope path, run the [facts bootstrap](../.shared/facts-bootstrap.md) passing that exact scope path as the bootstrap's `PROJECT_ROOT` (this skill's own `PROJECT_ROOT` keeps its meaning): once per path, ancestor paths added while widening included. An item measured at a path whose bootstrap cannot finish is `inconclusive`.

| Category                                                                        | Re-measurement                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contract`                                                                      | `fractal_inspect` `validate` with `scopes: ["documents"]`                                                                                                                                                                                                                          |
| `structure`                                                                     | `fractal_inspect` `validate` with `scopes: ["nodes","entry-points","boundaries","dag"]`                                                                                                                                                                                            |
| `verification`                                                                  | `fractal_inspect` `verification`, plus its `validate` action with `scopes: ["verification"]`                                                                                                                                                                                       |
| `bug`, `security`, `performance`, `maintainability`, `test`, or `documentation` | Spawn `../cross-review/reviewers/verifier.md` in re-verification mode with the joined complete original finding payload and `git diff <resolve_commit_sha>..HEAD -- <path>`; `CONFIRMED` means `resolved`, `REFUTED` means `unresolved`, and `INDETERMINATE` means `inconclusive`. |

MCP re-measurement applies only to FCA categories.

```text
mcp__plugin_filid_tools__fractal_inspect({
  action: "validate",
  path: <current eligible fractal path — never PROJECT_ROOT>,
  scopes: [...]
})
```

Resolve all accepted item paths first with one `fractal_inspect` `resolve` batch and read its `data.results`, or the artifact results when inline `data` is absent. Map results by their stable index. A failed result makes that item `inconclusive`; for each resolved result, start at `result.summary.ownerFractalPath` and retry the remaining `result.summary.chainPaths` ancestors only when required evidence lies outside the current scan root. The detailed selection and finding-identity rules are in `reference.md` §1.

Read the findings from the returned result or, when the payload exceeds the inline envelope budget, from its artifact. Reading an absent inline `data` as "the finding is gone" is how this step produces a false `resolved`.

Normalize the accepted item's project-relative path and preserve its original `(Rule, Path)` identity at every scope. An exact matching violation stops the search and remains `unresolved` or `unapplied`; do not widen it away. Only `indeterminate` or `unsupported` evidence for that rule permits the next ancestor. The first exact result stops the search, and exact absence resolves the item. Never pass `PROJECT_ROOT`; exhausted uncertain scopes stay `inconclusive`.

Derive each item's status from the matrix in `reference.md` §1. A status is derived from measured evidence only. Never mark an item resolved because the file appears in the delta.

`indeterminate` evidence never becomes a pass. An item whose rule could not be measured exactly is `inconclusive`.

## Step 4 — Judge the rejections

For each entry in the `## Rejected` section of `justifications.md`, apply the constitutionality rules in `reference.md` §2:

- Context is a condition, not a preference;
- Decision states what is done instead;
- Consequences state what the project now accepts.

A rejection that fails any of the three is `unconstitutional` and counts as an open finding. Timing, age, and intent-to-fix are not rationales.

## Step 5 — Derive the verdict

| Condition                                                         | Verdict        |
| ----------------------------------------------------------------- | -------------- |
| Any accepted item `unresolved` or `unapplied`                     | `FAIL`         |
| Any rejection `unconstitutional`                                  | `FAIL`         |
| Any item `inconclusive` and no failure above                      | `INCONCLUSIVE` |
| Every accepted item `resolved` and every rejection constitutional | `PASS`         |

## Step 6 — Write the report

Write `REVIEW_DIR/re-validate.md` from the template in `reference.md` §3.

Immediately continue to Step 7. Cleanup is Step 8 and runs last, because releasing the state deletes this file and Step 7 still needs it.

## Step 7 — Publish the Verdict to the Pull Request

Determine whether the current branch has a pull request, through whatever pull-request access the host provides. No tool is named here on purpose: this step states the requirement, and the executing agent uses whatever access it has.

| Situation                          | Action                                                   |
| ---------------------------------- | -------------------------------------------------------- |
| The branch has a pull request      | Post the comment from `reference.md` §4 — one per branch |
| The branch has no pull request     | Skip; record `pr-comment: none` in the terminal output   |
| Pull-request access is unavailable | Skip; record `pr-comment: unavailable`                   |
| Posting fails                      | Skip; record `pr-comment: failed` with the reason        |

Compose the comment from the `re-validate.md` Step 6 just wrote. A missing, unavailable, or failed comment never changes the verdict and never fails the run.

## Step 8 — Release the state on PASS

On `PASS` only:

```text
mcp__plugin_filid_tools__review_state({
  action: "cleanup",
  projectRoot: PROJECT_ROOT,
  branchName: BRANCH,
  confirm: true
})
```

`confirm` must be the literal `true`. On `FAIL` or `INCONCLUSIVE` the directory is kept — the next `resolve` run needs it.

## Terminal Output

```text
Revalidate: <PASS|FAIL|INCONCLUSIVE> (resolved <r>, unresolved <u>, unapplied <k>, inconclusive <i>, unconstitutional <c>)
PR comment: <posted|updated|none|unavailable|failed>
```

## Options

| Option       | Type   | Default | Effect                                    |
| ------------ | ------ | ------- | ----------------------------------------- |
| `--base REF` | string | auto    | Base ref passed through to `review_state` |

## Invariants

- Status comes from re-measurement, never from the delta's file list alone.
- `indeterminate` evidence never yields `PASS`; report each diagnostic's `nextAction` with it.
- The baseline is `resolve_commit_sha` from `justifications.md`, never `HEAD~1` and never the review base.
- Cleanup happens only on `PASS`, only with literal `confirm: true`, and only after the pull-request comment step has run.
- This skill never edits source, never commits, and never pushes. The only pull-request action is posting or updating its own verdict comment.
- A branch without a pull request is a normal outcome, not a failure.
