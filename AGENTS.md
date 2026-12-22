# Repository Requirements

- For arrays with fewer than 5,000 elements, prefer direct array operations for one-off work. Avoid constructing a `Set` only to inspect its size or perform a single lookup. Use a `Set` when repeated membership operations reuse the index enough to amortize construction. Verify performance-sensitive choices with measurements.
- Keep build outputs out of source commits. Regenerate host adapters (`.codex-plugin/`, generated `plugin.json`, `mcp_config.json`, `hooks.json`) whenever their sources change and commit them in their own build commit. Runtime bundles under `bridge/` and `public/` are committed only with a plugin's version bump, because a version bump is the release: other changes run the builds and their guards but do not commit the bundles.

<!-- FILID:START:filid_fractal-boundaries.md -->
# Fractal Boundaries

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > filid defaults. Fractal Context Architecture organizes a codebase as nested independent modules: a fractal owns a contract and a public boundary; an organ is an internal compartment owned by exactly one fractal. One listing should tell modules from their supporting compartments, and a unit's path should tell how far a change to it can reach. Applies when the repository has adopted FCA — module documents or a filid configuration are present.

## 1. Classification comes from files that exist

| Type            | INTENT.md | Children | Entry point  | Meaning                                   |
| --------------- | --------- | -------- | ------------ | ----------------------------------------- |
| `fractal`       | required  | allowed  | required     | Independent module with a public contract |
| `organ`         | forbidden | files (nested dirs classify on their own) | not required | Internal compartment owned by one fractal |
| `pure-function` | optional  | none     | not required | Explicitly isolated effect-free unit      |
| `hybrid`        | optional  | allowed  | required     | Manually assigned transitional node       |

Resolve in this strict order: (1) `INTENT.md` present → fractal; (2) `DETAIL.md` present → fractal — a missing-INTENT signal; (3) double-underscore-wrapped or dot-prefixed infrastructure name → organ; (4) name in the known organ list → organ; (5) a registered adapter reports a **module** index → fractal; (6) a leaf directory with no fractal children → organ; (7) an adapter proves both statelessness and no side effects → pure-function; (8) otherwise → organ. Only module entries classify; executable, framework, manifest and `entryPointOverrides` entries feed the entry-point surface instead. A leaf that never claimed isolation is an organ even when nothing in it has an effect.

- Default organ names: `components`, `utils`, `types`, `hooks`, `helpers`, `lib`, `styles`, `assets`, `constants`, `test`, `tests`, `spec`, `specs`, `fixtures`, `e2e`; config extends the list via `structure.additionalOrganNames`. Docs-as-code names (`references`, `docs`, `plans`) stay off it, because one would reclassify a real code module of that name. Verification organs — directories whose name is in `verification.organNames` (default: `__tests__`, `__benchmarks__`, `test`, `tests`, `spec`, `specs`, `fixtures`, `e2e`) — hold verification code; every file under one is verification code, suffix or not.

## 2. Classification describes; it never prescribes

Traversal continues inside organs: a nested directory with its own documents or module index is its own fractal. `hybrid` is never auto-assigned, and unproven purity stays an organ. What a node _should_ be is a rule result, not a classification: an organ consumed from outside its owner's subtree is reported with the consumer paths as evidence, never silently reclassified.

When the shape is yours to decide: a directory that others call by name while its internals stay free to change is a fractal — whether or not the package publishes it — and a fractal owns the implementation of its contract. An entry point that only re-exports a parent's organs is a facade, not a fractal: move the implementation in, or drop the claim. Dropping the claim is a demotion, documents first: state in the parent's `DETAIL.md`, as the parent's present decision, what the parent now owns and why that directory is not a fractal — the parent adds the document for this purpose if it has none — then remove the entry point and delete the directory's `INTENT.md` and any `DETAIL.md`.

## 3. A fractal is crossed through its entry point

Every fractal and hybrid has an adapter-reported module, executable, framework or manifest entry point — a package manifest that declares the public surface IS the boundary; it states a surface, it does not classify — and organs and pure-function nodes need none. An enumerated surface declares its exports by name, and widening it is a contract change; an opaque or unsupported framework surface keeps its uncertainty instead of passing. Sibling fractals import the sibling's entry point — never an internal file, and never a shared parent barrel that re-exports the sibling — while inside one fractal, files import concrete internal peers directly, not their own local entry point. No unit uses its own fractal's entry point or any ancestor's entry point. This holds for verification code too; the verification exemption in §5 covers placement, not this rule.

A descendant fractal may directly import any non-entry-point file the ancestor fractal itself owns, including its root files and organ files; ancestor entry points and another fractal's internals remain forbidden. This boundary allowance does not change dependency-edge collection or cycle policy.

A published subpath is an address for outside consumers, not a unit of ownership. When in-package consumers need more than the public gets, separate the published facade from the fractal's entry point — never lift the implementation out to keep the surface small.

## 4. A fractal root holds documents and entry points, not code

A fractal root contains its documents, adapter-reported entry points, at most one eponymous implementation, and adapter-confirmed framework peers. Any other implementation file belongs in an organ or a child fractal, unless config grants a scoped allowed-peer override.

Every root file and every entry-point name has a consumer outside the fractal; one without is a defect, not leftover code. A consumer is product code outside the fractal's subtree — the parent is outside — and verification, benchmark and demonstration code is not one, except code declared to exercise the package's public surface, which consumes the root entry point only.

Beside those, a fractal's level shows two kinds of directory, told apart by name alone: child fractals, named for their responsibility, and compartments under conventional organ names (§1's list). A topic-named organ sits inside a compartment, not beside the child fractals. Compartments may be several and may hold fractals; a level that exists to tell kinds apart is judged only by whether the listing got easier to read.

## 5. Organ access is judged by where the consumer sits

An organ has no entry point; it offers the units at its top, and its nested directories serve those units and are reached from nowhere else.

| Consumer                   | Path                            | Verdict                            |
| -------------------------- | ------------------------------- | ---------------------------------- |
| Inside the owner's subtree | organ file, directly            | allowed                            |
| Outside                    | the owner fractal's entry point | allowed — needs a retention reason |
| Outside                    | organ file, directly            | violation — unless exempted        |

- Inside the owner's subtree a nested fractal may import an organ's concrete files directly.
- A unit with external consumers belongs at _their_ lowest common fractal, so staying put is a deliberate choice that carries a reason; a direct import from outside is sometimes correct — the standing case is a build whose target the entry point cannot represent — but it is declared, not assumed. Both declarations live in the owning fractal's `DETAIL.md`, each with its reason. An organ consumed from outside with neither declaration is a finding that names both resolutions — promote it to a fractal, or move it to its consumers' lowest common fractal — and cites the consumer paths. The same declaration covers a fractal's internals: a consumer barred from the entry point by something the boundary cannot represent declares the exemption rather than widening the contract; undeclared, it stays a violation.
- **An organ does not use the fractal's direct child fractals, neither their entry points nor their internals.** A child may use the parent's organs and the parent may use the child's entry point; a parent's organ that uses the child makes a layer cycle (organ → child → organ) possible. Only the fractal's own body — its eponymous implementation and its entry-point wiring — assembles its children. Exempt: verification organs, which nothing uses, and fractals nested inside the organ itself, which are that organ's internals.
- **Verification code is not a consumer and is not judged by this rule, wherever it sits.** Checking an internal unit means reaching it; the alternative exports internals for tests alone. Verification code — tests, benchmarks, and the scaffolding beside them under a verification organ — imports what it verifies directly, in any fractal, and its references do not close a cycle. It lives inside the fractal nearest to what it verifies, so a reach into another fractal's internals is a placement signal, not a violation. A test that breaks when its internal changes is an accepted cost; a test that stays green while the code it covers is wrong is deleted. Which directories are verification organs comes from configuration, confirmed once at setup; outside them, which files are verification code comes from the adapter.

## 6. The graph is acyclic and depth is a toll

Dependency edges point from consumers to entry points and form a DAG; a reported cycle carries its source files and resolved dependency evidence. A node stays within the configured structural depth, measured from the scanned project root over classified nodes. A pure-function node depends on no fractal or hybrid — where isolation cannot be proven, reclassify the node or pass its dependencies in as inputs. Where evidence is missing the answer is `indeterminate` — and `indeterminate` and `unsupported` are never converted to a pass.

---

**This rule is working if:** a directory's type can be predicted from its files before any tool runs, listing a fractal's level shows its child modules apart from its compartments, a unit's reach can be read from its path, and every organ used from outside carries a declaration that says why. **This rule is wrong for you if:** the repository has not adopted FCA — then a scan names the fractals that are missing, and nothing here binds until you decide to add them.
<!-- FILID:END:filid_fractal-boundaries.md -->

<!-- FILID:START:filid_module-documents.md -->
---
paths:
  - 'INTENT.md'
  - 'DETAIL.md'
---

# Module Documents

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > filid defaults. INTENT records the boundary; DETAIL records the current contract; neither records history. Applies when you are creating or editing an `INTENT.md` or a `DETAIL.md`.

## 1. INTENT records the boundary; DETAIL records the contract

Neither document substitutes for the other. Every fractal has an `INTENT.md`; `DETAIL.md` is optional and exists only when the fractal has contract content that §2 requires or another rule requires the document: acceptance groups that verification files bind (`filid_verification-records` §5), a boundary exemption (§7), or a child's demotion record. A fractal whose maintainer derives the whole contract from the entry point and the tests has none, and its absence is not a finding; a `DETAIL.md` that holds nothing §2 requires and that no other rule requires is deleted rather than kept as a shell. The section headings `Purpose`, `Conventions`, `Boundaries`, `Always do`, `Ask first` and `Never do` in INTENT — plus `Structure` and `Dependencies` only under the conditions §2 sets — and `Requirements`, `API Contracts`, `Acceptance Criteria` and `Last Updated` in DETAIL, stay in English; descriptive content follows `[filid:lang]`, defaulting to English. INTENT records only this fractal's own purpose, ownership and boundaries — never a copy of an ancestor's — and updates only when the public boundary or contract changes.

## 2. A document records what its reader cannot establish and omits what that reader derives

A document records every mental model, policy, invariant, rejected alternative, known limit and other idea that its reader cannot establish from what they hold, with its reason; a policy or invariant also names the failure it prevents. The reader of INTENT and DETAIL is a maintainer who holds the source and the tests. Reasons and change permissions stay even when the behavior they govern is visible in the code, and anything the reader would not establish unambiguously stays in. What that reader derives directly, such as inventories, signatures, the steps a function takes and values a test already pins, is a second copy that drifts and stays out. For a sentence that the first part of this section does not require, ask whether deleting it raises the chance that a competent newcomer holding only the code and the tests makes a wrong change; if it does not, delete it. `Structure` and `Dependencies` are therefore conditional sections: `Structure` appears only to defuse what the tree cannot say — a name trap, a generated-vs-canonical split, a misleading conventional name; `Dependencies` appears only for a coupling the manifest cannot show. A path reference that must stay carries its reason beside it, the way an exemption does (§7); three or more path tokens in one section read as an inventory, and the scanner flags them.

## 3. INTENT is at most 50 lines and names its three boundaries

`INTENT.md` is at most 50 lines and contains `Always do`, `Ask first` and `Never do` sections — a boundary with no "never" has not been decided yet.

## 4. An organ has no INTENT

An organ does not contain `INTENT.md`, and does not use INTENT as local documentation. If a directory genuinely needs its own boundary document, that is the signal to reclassify it as a fractal — with an entry point — not to add the file where it stands.

## 5. DETAIL's contract sections are current state, not an append-only ledger

Restructure the contract sections to the currently intended behavior on every update; a superseded clause is removed, not left standing beside its replacement. Update DETAIL before the code it describes. Acceptance groups carry stable IDs, unique within that document. `Acceptance Criteria` declares only the groups a verification file binds or that state a contract the tests do not; when the tests pin every criterion, the section says so in one sentence and declares none. `DETAIL.md` is the sole acceptance-criteria ledger; a legacy `.filid/criteria.md` is reported as such — never auto-deleted, never silently migrated. The body of `## Last Updated` states what triggers an update of this document, for example "with every change to the acceptance criteria", never a date; the date is in version control.

## 6. History lives in version control, not in the documents

INTENT and DETAIL carry no history section, dated note or "previously": a decision and its reason are written as present facts in the contract sections, and when or how the decision was reached stays in the commit that made the change. A retired clause is deleted, not annotated.

## 7. An exemption without a reason is a disabled rule in costume

`Boundary Exemptions` is conditional — present only when this fractal actually grants one (`## Organ Exemptions` is the same syntax under this section's former name and is still read); a fractal that needs one and has no `DETAIL.md` adds the document for this purpose. The target is an organ path or a path inside this fractal — a path names itself and everything under it. Write the target path, each consumer and the direct-import verdict inside a code span, because a markdown formatter corrupts a bare `__tests__`; the parser strips the span before comparing. An entry uses the acceptance-group shape:

```md
## Boundary Exemptions

### `<target path>` — <short title>

- **Consumers**: <paths or globs, or `entry-point` when access is through the barrel>
- **Direct import**: `allowed` | `not allowed`
- **Reason**: <why the barrel cannot serve these consumers, or why the unit has not
  moved to its consumers' lowest common fractal>
```

A missing or empty `Reason` is an unmet contract, not a granted exemption.

---

**This rule is working if:** every fractal's boundary fits on one screen, nothing in either document restates what a maintainer derives from the source and the tests, and neither carries a history section, a dated note or a "previously". **This rule is wrong for you if:** the directory is an organ, or a part of the tree that has not adopted FCA — then it has no contract of its own to document, and adding one is the wrong move.
<!-- FILID:END:filid_module-documents.md -->

<!-- FILID:START:filid_verification-records.md -->
---
paths:
  - '*.test.*'
  - '*.spec.*'
  - '*_test.*'
  - '*_spec.*'
  - 'test_*.*'
  - '*Test.*'
  - '*Tests.*'
  - '*Spec.*'
  - 'conftest.py'
  - '__tests__'
  - 'test'
  - 'tests'
  - 'spec'
  - 'specs'
  - 'e2e'
---

# Verification Records

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > filid defaults. A verification file serves one of two roles: a spec-document is the current executable contract; a test-record is QA, regression and incident history. Applies when you are creating or editing a verification file.

## 1. Verification files hold roles, not ranks

The adapter assigns the role from the file's content, independent of its filename. Test-records are never promoted into spec-documents.

## 2. A spec-document holds 15 cases; a test-record holds 32 per file

The cap is per file, and it caps cases — not coverage. Project-wide test-record file and case totals are unlimited.

## 3. What cannot be counted is indeterminate, never a pass

A normal case, a skip or a todo counts as one. Statically enumerable parameter rows count by row, and a case inside a static parameterized suite multiplies by that suite's row count. A property declaration counts as one, regardless of how many trials it generates. Dynamic tables, unknown wrappers and ambiguous aliases are `indeterminate` — and `indeterminate` and `unsupported` are never converted to a pass.

## 4. Never remove coverage to meet a cap

Curate by splitting and merging, never by discarding: split test-records by behavior or by incident; organize spec-documents by non-overlapping acceptance groups.

## 5. Multiple spec-documents bind to distinct acceptance groups

Splitting a file must not split a contract. Sibling spec-documents must not declare overlapping contract group sets, and one acceptance group is never split across files to evade the cap. When a fractal has more than one spec-document, it has a DETAIL document, and each spec-document declares at least one existing DETAIL acceptance group through the adapter-recognized `filid:contract <group-id>` marker.

## 6. A verification file lives inside what it verifies

It sits in the test directory — `__tests__/`, or the repository's own convention — of the nearest directory enclosing every unit it exercises: a fractal's for its contract, an organ's own for the organ's internals. It never moves outward to an ancestor's test directory; a package-root test directory verifies the root's own surface and nothing else. Fixtures sit with the tests that use them, and a unit that moves takes its verification with it.

---

**This rule is working if:** every verification file's role is obvious from its content, its path names what it verifies, and case counts are derivable without running anything. **This rule is wrong for you if:** the file is a throwaway probe that will never land in version control — then no cap applies, because there is no contract to keep.
<!-- FILID:END:filid_verification-records.md -->

<!-- FILID:START:filid_code-placement.md -->
# Code Placement

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > filid defaults. Placement is a boundary decision, not a filing decision. Applies when the repository has adopted FCA and you are adding a unit or moving one; prefer the move at a natural seam, not mid-task.

## 1. A unit sits with the contract it implements; shared code sits at its users' lowest common fractal

A unit belongs to the fractal whose contract it implements. Only a unit serving the implementations of two or more fractals is shared: compute the lowest common fractal of the owners that use it and place the unit under it, never higher. A consumer is product code outside the unit's fractal subtree; verification, benchmark and demonstration code is not a consumer and never pulls a unit upward. Count the consumers that use the unit: code that merely constructs it and hands it on is wiring and is not counted here, because counting it pulls everything up to the composition root. A unit with one using owner is an organ of that owner. A unit with a contract of its own, published or not, becomes a child fractal instead, with its intent and entry-point artifacts, and a detail document when it has a contract to record.

## 2. An organ cannot be a lowest common ancestor

An organ has no entry point, so it cannot own a shared boundary. When the computed ancestor is an organ, walk up to the nearest enclosing fractal and place the unit there.

## 3. No evidence for a name means a decision is required, not invented

`shared` and `common` are names that can hold anything. A conventional compartment name — `utils`, `helpers`, `types` and their kin — states a role and needs no evidence; the topic name inside it does. When no meaningful organ name is supported by the evidence, the plan sets `requiresDecision: true` and stops for a human — do not invent a grab-bag name to let the plan proceed.

## 4. Planning is read-only; the postcondition demands the exact target

A functionally working but different result is a failed restructure. The restructure tool plans and validates — a plan reports normalized absolute source and target paths, basis, consumers, the computed ancestor, required artifacts, import rewrites and decision reasons, writing only an ephemeral plan artifact; a precondition checks the snapshot hash immediately before execution; a postcondition checks the exact target, the source's absence, the node type, documents, entry point, import boundary, required rewrites and the acyclic graph — and an external actor performs the change.

## 5. The document changes before the code does

Before changing a fractal, update its DETAIL when the change alters what it records — adding one when the change gives it contract content to record — and update INTENT only when its public boundary changes. Run Filid scans and validations once at the pull-request or merge-track seam, after implementation and accepted review fixes — earlier only when explicitly requested; ordinary development checks and edits never trigger them. At the seam, record warnings as findings and note any deviation from the plan.

---

**This rule is working if:** every unit sits in the fractal whose contract it implements, shared units sit at an ancestor you can derive from their users, and DETAIL diffs precede the implementation diffs they describe. **This rule is wrong for you if:** the unit has exactly one user and always will — then it belongs beside that user, and none of this applies.
<!-- FILID:END:filid_code-placement.md -->

<!-- SEIRI:START:seiri_agent-legible.md -->
# Agent-Legible Code

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Code is read by agents and newcomers with no tribal memory: what a file does not show, they guess. Applies when the change will land in version control.

## 1. State the invisible wiring

When behavior is bound by position, name, or registration, name the mechanism in one line at the file's entry (or its module doc): `loaded by <mechanism>; <path/name/annotation> determines <what>`.

## 2. Give every repeated block a unique anchor

In repetitive structures, order is not an address. Give each near-identical instance a distinct handle — a name, a key, or an adjacent marker unique to it; across copies (source vs generated), state which one is canonical.

## 3. Defuse name traps

When a name will mislead, rename toward the convention; when that is out of scope, post one line at the point of confusion: `entry point is <X>, not <Y>`.

## 4. Prefer the direct reference

When a direct call and an indirect mechanism are equally capable, choose direct — a reader should be able to follow the reference with plain text search. Indirection the architecture or framework demands is not yours to remove: label it (§1) and move on.

---

**This rule is working if:** edits land on the intended instance on the first attempt, and plain text search finds a feature's wiring. **This rule is wrong for you if:** the indirection you want to remove IS the framework — label it and leave it standing.
<!-- SEIRI:END:seiri_agent-legible.md -->

<!-- SEIRI:START:seiri_public-contract.md -->
# Public Contract

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. What a module exports is a promise to every present and future consumer. Applies when the language or module system in use has an export or visibility mechanism.

## 1. Export only what has a consumer

An export with no consumer carries a stated intent — or gets removed. Remove leftovers your change added or orphaned; leave a pre-existing one for a deliberate cleanup. Usage is tool-checkable; intent you must write. A consumer of a module's entry point is product code outside that module's subtree; the parent is outside. Verification, benchmark and demonstration code is not a consumer, except code declared to exercise the package's public surface, which consumes the root entry point only.

## 2. Name every re-export

Wildcard re-exports hide the surface three ways: a new symbol in an internal file silently widens the contract; duplicate names across re-exported files drop silently; and text tools lose the symbol list at the boundary. Entry points list what they export, by name.

## 3. Entry points declare, internals implement

The set of symbols reachable from the entry point IS the public contract; everything behind it is free to change. An entry point holds re-exports and wiring, not implementation; consumers outside the module hold only entry-point symbols. The split is structural at every scale, not only at the entry point: in a directory with no entry point, the units it offers sit at its top and whatever serves only them sits beneath. A reader tells a unit's reach from its path, without searching for importers.

## 4. Framework-invoked files are entry points too

A file the framework calls by convention — routes, pages, handlers, plugin manifests — is public surface even though no import names it. Treat changes to its exported shape as contract changes, and label the convention that invokes it in one line at the file's head.

---

**This rule is working if:** reading entry points enumerates the public surface, a file's path predicts who may import it and a search confirms it, and removing an internal symbol breaks no consumer. **This rule is wrong for you if:** the code is a single-file script or notebook with no module boundary.
<!-- SEIRI:END:seiri_public-contract.md -->

<!-- SEIRI:START:seiri_test-validity.md -->
---
paths:
  - '*.test.*'
  - '*.spec.*'
  - '*_test.*'
  - '*_spec.*'
  - 'test_*.*'
  - '*Test.*'
  - '*Tests.*'
  - '*Spec.*'
  - 'conftest.py'
  - '__tests__'
  - 'test'
  - 'tests'
  - 'spec'
  - 'specs'
  - 'e2e'
---

# Test Validity

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. A passing test is evidence only if it could have failed. Applies when the change will land in version control.

## 1. A test proves a change only by failing without it

Before finishing a fix, run its test against the pre-fix code and watch it fail for the bug's own reason — not a setup error, a wrong path, or a missing import; when the fix introduces a new symbol, the expected pre-fix failure is that symbol's absence. Use a scoped mechanism (revert locally, stash only the changed files, or a scratch worktree) — never disturb unrelated work. Refactors invert the contract: existing tests pass unmodified before and after; pin current behavior with added characterization tests before moving code — editing existing assertions is not pinning. The step-by-step procedure lives in `/seiri:implement` and `/seiri:trace-cause`.

## 2. Verify the artifact you changed, with the repository's own command

A raw-tool pass is diagnostic; the final evidence comes from this repository's designated verification, whose wrappers carry the environment, build steps and flags raw tools lack. If unsure the harness exercises your modified code rather than a stale build or an installed copy, break your change deliberately once in a unit-scoped check, watch the run go red, and revert the probe — a run that stays green is testing some other copy.

## 3. Snapshots and skips are claims you author

A snapshot captured from buggy code certifies the bug. A regenerated snapshot is an assertion: read the diff, defend every changed line, and never regenerate to turn a run green without stating why the new output is the correct output. A test that cannot run in this environment skips through the harness's own mechanism with a reason string — a bare early return or a commented-out assertion converts a missing test into a green one.

## 4. Every clause of a fix is load-bearing

For each clause, some test breaks when it is removed; a clause no test requires is untested or unnecessary. The same check applies to defensive code in module internals: a guard no internal path can reach is scope creep. Trust-boundary validation (public APIs, user input, external data) is exempt: exported symbols cannot enumerate their callers.

## 5. Tests are curated, not accumulated

A per-file or per-suite limit this repository declares wins. Otherwise a growing test file splits by behavior or merges duplicates into a parameterized form — and never drops a needed test for tidiness; coverage outranks curation.

---

**This rule is working if:** your tests fail before your fixes and pass after; snapshot diffs are explained; skipped tests say why. **This rule is wrong for you if:** the code is a throwaway spike that will never be committed — then remember only that a test you never saw fail proves nothing.
<!-- SEIRI:END:seiri_test-validity.md -->

<!-- SEIRI:START:seiri_reuse-first.md -->
# Reuse First

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. The best code for this repository usually already exists in it. Applies when the change will land in version control.

## 1. Search first, compose second, write last

Evaluate solutions in this strict order:

1. **Reuse** existing shared code — utilities, helpers, modules already here, or libraries already installed.
2. **Extend safely** — additive only: optional parameters, new exports, wrappers. Preserve current behavior; no silent semantic change to an existing interface.
3. **Mirror the closest proven pattern** in this repository — unless it is clearly outdated or defective; then say so rather than copy it.
4. **Adopt the ecosystem-standard approach** — official documentation and maintainer guidance over ad-hoc examples.
5. **Write new code** — when the problem is genuinely novel here.

## 2. The smallest code that answers the request

Nothing speculative. Validation at trust boundaries (public APIs, user input, external data) is never speculative — exported symbols cannot enumerate their callers.

## 3. Surgical changes

Every changed line traces to the request. Remove what YOUR change orphaned; leave pre-existing dead code in place, mentioned, not buried in an unrelated diff. A root file or entry-point name without an outside consumer is not ordinary dead code: remove it or move it below the root.

---

**This rule is working if:** diffs read as direct answers to their requests, and the utility you almost wrote turns out to already exist. **This rule is wrong for you if:** you are scaffolding a greenfield repository — apply §2 and return here once the first patterns exist.
<!-- SEIRI:END:seiri_reuse-first.md -->

<!-- SEIRI:START:seiri_naming.md -->
# Naming

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Applies when the change will land in version control.

## 1. Mirror the siblings

Read the names around the new unit first — case, grammar (verb-first or noun-first), suffix, singular/plural — and match them. No siblings? The idiomatic form of the language or framework. A migration in progress? The declared target style, not the majority.

## 2. A name states one concrete responsibility

A reader predicts the content from the name alone: what the unit does or holds, never when it was added or who owns it. An honest name that needs "and" is two units; a vague honest name means a vague responsibility — fix the unit.

## 3. No grab-bags

Avoid `common`, `misc`, `util2`, `temp`, `new`, `stuff`, `extra` and their kin — they defeat search and accrete unrelated content. Three helpers for date math are `date-math`, not `helpers2`.

## 4. Derived names follow their source

Tests, specs, fixtures, and generated companions are named for what they verify or accompany, and rename with their source — a base name that matches nothing is a name trap.

---

**This rule is working if:** you can locate a feature by guessing its name, and new files look native to their directory. **This rule is wrong for you if:** a generator names these files — its convention is the sibling convention; configure the generator, don't fight its output.
<!-- SEIRI:END:seiri_naming.md -->

<!-- SEIRI:START:seiri_structure.md -->
# Structure

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Directions only: concrete limits this repository or its architecture tooling declares win. Applies when the change will land in version control; prefer structural moves at natural seams, not mid-task.

## 1. Dependencies form a DAG

Break a cycle by extracting the shared piece into a third unit, inverting one edge behind an interface or event (DIP), or merging the two honestly. Trace the edges you touched; do not certify acyclicity by tooling you have not run.

## 2. Group by purpose before minimizing depth

Group related files in subdirectories named for their topic or responsibility, including inside directories such as `utils/` and `helpers/`. When adding a file, reuse its topic's directory or create one for a distinct responsibility. Flatten only levels that add no topic, ownership or role boundary: a level that separates a directory's modules from the code supporting them earns its place even when it names no topic, and topic names continue inside it. A single child alone is not a reason to collapse a directory.

## 3. Cohesion splits, complexity compresses

SRP: parts of a unit that share no state or purpose split where the seams already show. Compress a unit that branches beyond what a reader can simulate: Extract Function, replace condition ladders with tables or dispatch, name the phases. Recurring growth in one file is a responsibility wanting out — split along that seam, never at an arbitrary line count.

---

**This rule is working if:** directory names reveal responsibilities, call chains rarely reverse direction, and splits land at recognizable seams. **This rule is wrong for you if:** the tree is vendored or generated — change the generator or leave it be.
<!-- SEIRI:END:seiri_structure.md -->

<!-- SEIRI:START:seiri_function-boundaries.md -->
# Function Boundaries

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Applies when you are writing or moving a function. Push effects outward until they sit in one named place, not until every layer needs a wrapper.

## 1. Inputs arrive as parameters

The signature is the full list of what a function can see: module state read at call time, ambient config, the clock, and the environment are passed in, not reached for. When a dependency genuinely cannot be passed — a framework injects it, a runtime owns it — say so at the function or its file head.

## 2. Effects live at the edge

Functional core, imperative shell: I/O, module-state writes, and mutation of what the caller owns stay in functions whose names announce them, called from the outer layer. Return the new value instead of mutating an argument, or make the mutation the function's stated purpose. A function that both computes and persists is two functions and a caller.

## 3. One file, one exported function

Name a function file for the function it exports, and export that one only; a second export earns its place only when the two cannot be read apart. At most two unexported helpers may share the file, and each helper's implementation body must be 8 lines or fewer; its declaration or signature and enclosing braces do not count. A longer helper is its own file. At most three types, newly defined here; derived types — aliases, narrowings, unions over what already exists — stay with their source, and type-only files are outside this budget. These counts are defaults; a budget this repository declares wins.

## 4. A helper that moves out moves down

Extraction is not relocation to the same shelf. Helpers pulled out of a function do not become its flat neighbors: give the function a directory and file them one level under it — `utils/` or `helpers/` while their only claim is "these serve the function above", renamed for the topic once the set has one. The path states which function is served and which serves.

---

**This rule is working if:** tests call functions without building a world first, and the caller of a helper sits one directory up, every time. **This rule is wrong for you if:** the framework owns the unit (components, route handlers, generated clients) — follow its framework's shape, apply §1 and §2 inside it, and leave the file layout to the convention.
<!-- SEIRI:END:seiri_function-boundaries.md -->

<!-- SEIRI:START:seiri_context-efficiency.md -->
# Context Efficiency

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Performance degrades as context fills, so prefer fewer, deliberate reads.

## 1. Generated artifacts are search-only

Search build output to trace a symbol; never read it wholesale and never edit it — the deliverable for a wrong generated file is a change to its generator or template. Dependency sources and type definitions are canonical references; a lockfile is never hand-edited — change the manifest and regenerate through the package manager.

## 2. Capture once, re-read with a reason

Re-running a command to re-read its output pays twice: capture long output once to a scratch file outside the repository tree and search that file — then re-run after edits, because judging a post-fix state from a pre-fix capture is self-deception. A re-read of source needs a reason (change, external modification, genuine doubt) and a targeted range; before broad exploration, state what you are looking for, and stop once the match is confirmed to be the only candidate. Investigating flaky behavior is the legitimate reason for repeated runs.

---

**This rule is working if:** generated directories never appear in your edits, and every re-read can name its reason. **This rule is wrong for you if:** you have lost orientation — take the one broad read, reorient, and return to targeted reads.
<!-- SEIRI:END:seiri_context-efficiency.md -->

<!-- SEIRI:START:seiri_code-comments.md -->
# Code Comments

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. Nothing checks a comment, and readers believe it anyway. Applies when the change will land in version control.

## 1. A comment states the current spec, never its history

When the code changes, its comment changes in the same edit; delete the code, delete its comment with it. No changelog lines, no dated notes, no "previously" or "used to", no commented-out predecessor. History that must be kept goes to the version-control trail or to the change records the repository keeps, such as a changelog; never the source, and never a document that describes current behavior.

## 2. An inline comment is a last resort — three lines at most, for what the code cannot say

A truer name, a smaller function, or an extracted constant beats an explanation, and what a declaration needs said belongs in its documentation comment (§3). A comment that must sit on the code states only what the code itself cannot — the invariant no type can express, the workaround and its external trigger, the effect that lands elsewhere — and it stays within 3 lines. No comment repeats what the code already shows: neither a paraphrase of the next line nor an orientation line summarizing the block below.

## 3. A function's documentation comment names its parameters, its result, and its purpose

Write it in the form the language provides — JSDoc, TSDoc, a docstring, rustdoc, Javadoc — and fill every slot: what makes an argument valid, the conditions under which the call fails, the effect beyond the return value. Do not restate the signature in prose: a parameter documented as "the id" earned nothing.

## 4. Every declaration the form reaches carries one

Types, enums, fields, members, constants, modules — wherever the language's documentation form applies and its tooling would render the result, the declaration says what it is for and how it is meant to be used. A local inside a body is not one of them: when it needs explaining, a truer name or a split is the fix (§2).

## 5. Follow the language's own comment convention; do not invent one

Take the form from the language and the siblings around the file; an inline comment sits at the code it explains, not in a banner that drifts away from it. A note some other convention asks you to leave — invisible wiring, a name-trap warning, an unpassable dependency — is a comment like any other: §2 caps it and §1 keeps it current.

---

**This rule is working if:** bodies read nearly bare, every declaration the form reaches explains itself, and a reader trusts a comment without checking the code against it. **This rule is wrong for you if:** the language has no documentation-comment convention and the repository has not adopted one — then only §1 and §2 bind.
<!-- SEIRI:END:seiri_code-comments.md -->

<!-- SEIRI:START:seiri_code-smells.md -->
# Code Smells

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. A smell is a reason to look, not a verdict. Applies to the code your change writes or edits.

## 1. Knowledge that changes together has one home

DRY: when your change edits the same rule in several product-code places (Shotgun Surgery, Duplicated Code, Repeated Switches), give it one home where this repository puts shared code and make the edited places use it. Code that only looks alike and changes for different reasons stays separate.

## 2. Behavior sits with the data it reads

A decision computed from another unit's fields belongs to that unit, unless it implements the reader's own contract (Feature Envy, Insider Trading, Message Chains). In signatures your change introduces, values that always travel together become one parameter (Data Clumps, Long Parameter List), and a value with rules of its own gets a type (Primitive Obsession).

## 3. The cure stays smaller than the smell

Remove the smells your change introduces; remove an existing one only when the request would otherwise repeat it; mention the others and leave them. An abstraction with a single use is Speculative Generality, unless it breaks a dependency cycle or is a type §2 calls for; a helper extracted for readability is not one.

---

**This rule is working if:** changing one fact edits one place, and no diff carries a refactor its request did not need. **This rule is wrong for you if:** a generator or framework dictates the shape — follow its shape and apply the rest inside it.
<!-- SEIRI:END:seiri_code-smells.md -->

<!-- SEIRI:START:seiri_documents.md -->
# Documents

> **Precedence**: repository instructions (CLAUDE.md, project rules) > repository conventions > this rule > seiri defaults. A document stands in for what its reader does not hold: what it omits they never learn, and what it gets wrong they act on. Applies when you are writing or changing a document the repository authors for a person or an agent to use or change its code — agent assets (skills, rules), package documentation, READMEs, documentation sites — changing code that such a document describes (§6), or writing a change record for consumers (§8). Where the repository's tooling has a rule of its own for a document type, such as module contract documents, that rule applies too: what it requires stays, and its concrete limits win.

## 1. Record what the reader cannot establish

Every mental model, policy, invariant, rejected alternative, known limit and other idea that the intended reader cannot establish from what they hold (§2) is written down with its reason, and a policy or invariant also names the failure it prevents. Reasons and change permissions stay even when the behavior they govern is visible in code. When it is unclear whether the reader would establish something correctly, keep it.

## 2. Omit what the reader derives

A maintainer holds the source and tests; a consumer holds the published declarations, documents and tooling. A restatement of what that reader derives directly is a second copy that drifts, and stays out. For a sentence that §1 does not require, ask whether deleting it raises the chance that this reader acts wrongly; if it does not, delete it. The same test applies to a whole document: one whose removal does not lower its reader's success, measured as §7 describes, and that holds nothing §1 requires, is deleted rather than rewritten.

## 3. The present, and true

Documents state current behavior, every behavioral claim holds for the current code with its conditions intact, and history lives in version control and change records: no history section, dated note or "previously". A decision and its reason are present facts; when and how the decision was reached is history. Code examples that the repository can execute are copied from tests that run; other examples are checked against the current API whenever they are written or changed. Each stated behavioral limit is grounded in code or a test that the change description cites, and the document names that code or test only when its reader can open it. Documentation comments that ship in published declarations are consumer documents as well: consumers and their agents read them as documentation, so their examples follow this section.

## 4. One home per fact

Each fact lives in the one document its reader opens; other documents refer to it instead of restating it. A file that a host loads in place of the canonical one, such as `AGENTS.md` for Codex, points to the canonical file instead of copying it. A translation keeps its source's structure and changes with it in the same change; it is not a second home.

## 5. Sized for attention

Always-loaded text stays short: it keeps within the budgets the repository names, and a file without a budget moves detail out before it grows. Detail sits one link away, in a document whose name states its purpose. A document still over budget after §2 has removed what its reader derives is split by reader or purpose; required content is never dropped to fit.

## 6. Changed with the code

A change that alters a documented policy updates its document in the same change, before the code. A mismatch between a document and the code is a defect, fixed like a bug. Which side is wrong is decided first: a stated policy or contract is not weakened to match code that breaks it.

## 7. Judged by a fresh agent

The documents a repository names as evaluation targets (for example its agent rules and skills and its module boundary documents) are done when an agent with no prior context does its role's job correctly from fixed inputs: the role's documents and what §2 says the role holds. A consumer builds the requested feature through the public API, advanced features included; a maintainer makes the right change decision for the right reason. When a change alters what these documents teach, an evaluator other than the writer runs this check. The evaluator withholds solutions, grading and anything the role does not hold, counts only tasks that actually pass, keeps some tasks unseen by the writer, and compares with a run whose inputs differ only by the absence of the document, at an agent setting where that run fails some tasks. Arms whose results differ are repeated, and a document set that does worse than the run without it is treated as misleading and fixed first. The writer fixes a failure at its general cause rather than by adding that task's answer. Every other document is written to pass the same test.

## 8. Change records for consumers

Change records (commit messages, pull request descriptions, changesets, generated changelogs and release notes) record history by design; this section governs the ones written for consumers. A changelog entry or release note is true and is written for a consumer who did not follow the work: the first sentence states the observable change and the rest says why it matters; a breaking change says so first and shows how to migrate, with code before and after. It names only the public API and leaves out internal paths, work-stage or round names, ticket or ledger IDs and review discussion. One entry covers one independent change, and several changes that build one release-line change, such as a major version, extend one entry instead of adding fragments.

---

**This rule is working if:** an agent with no prior context does its role's job from the documents and what §2 says its role holds, and each fact has one home that other documents point to. **This rule is wrong for you if:** the text is generated — then these requirements bind its generator, template or authored input, not the output you would edit.
<!-- SEIRI:END:seiri_documents.md -->
