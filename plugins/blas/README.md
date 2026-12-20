# blas

> Irish `blas`, "taste", and the accent a place leaves on speech. Read it as "blahss".

A plugin for Claude Code and Codex that writes and revises documents for their purpose. It deploys one short rule file that holds the basics of writing and the tastes you choose, and it ships one skill for each kind of document.

Korean documentation: [README-ko_kr.md](./README-ko_kr.md)

## What it does

blas separates three things that a single rewriting prompt mixes together.

| Layer | Decided | Holds | Lives in |
| --- | --- | --- | --- |
| Basics | Never; always on | What holds for any document | The rule file |
| Tastes | Once, in setup | The habits you chose | The rule file |
| Purpose | Per request | The form one kind of document keeps | A skill |

The rule file applies when the agent writes or revises a document. It does not change the shape of every reply; that is the job of an output style.

blas does not store or imitate your voice, does not detect patterns with regular expressions, and does not aim to evade detectors of machine-written text.

## Install

```
/plugin install blas
/blas:setup
```

`/blas:setup` opens a local settings page. You choose where the rule file goes, how far a revision may go, and which tastes to include. The page shows the file it will write, and nothing is written until you save.

## The rule file

One file, `blas_writing-policy.md`, is composed from the lines you chose. With every taste selected it reads:

```markdown
# Writing Policy

## When writing or revising a document:

- Follow Grice's maxims.
- Omit needless words.
- Write terms in full.
- Put statements in positive form.
- Use definite, specific, concrete language.

## When writing a document:

- Explain an operation as precondition, action, result.
- Argue from stated definitions and premises.
- Write for a reader who lacks your context.

## When revising a document:

- Revise as a copyedit.
- Keep every claim as strong as the source states it: the same certainty, scope and frequency.
- Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

- **Basics** are always included: Grice's maxims and concision when writing or revising, and keeping claims and facts when revising.
- **Revision level** is one of proofread, copyedit, line edit and rewrite. The default is copyedit. The level decides how much a revision may change, including whether it may add facts or grow longer.
- **Tastes** are six optional lines. The three that change wording need copyedit or higher, because a proofread changes typos and notation only.

The file goes to your user rules by default, so it applies in every repository. You can deploy it to one repository instead. Choosing the other location moves the file. A copy the plugin cannot remove is reported, and you must remove it by hand. Saving replaces the whole file, so edits made by hand to the deployed file are overwritten.

On Claude Code the file is `~/.claude/rules/blas_writing-policy.md` or `<repository>/.claude/rules/blas_writing-policy.md`. On Codex it is a marked section of `AGENTS.md`.

## Design

- A reference compresses a rule. Where a well-known source says it, the line names the source and adds no explanation.
- One item belongs to one layer. What depends on the kind of document is written in a skill and never in the rule file.
- Rules and skills are written in English and name no grammar or vocabulary of a particular language. Applying them to another language is left to the model.
- File writes, paths and browser opening go through the shared ogham packages, so the plugin behaves the same on Claude Code and Codex, and on macOS and Windows.

## Skills

Call a skill by the kind of document. The agent can also pick one from its description.

| Skill | For | Keeps |
| --- | --- | --- |
| `/blas:essay` | Letters, personal essays, speeches | The author's voice, anecdotes and rhythm |
| `/blas:changelog` | Pull request bodies, commit messages, release notes | The summary line, identifiers and figures; never longer than the source |
| `/blas:persuasion` | Proposals, design rationale, opinion pieces | Claim, grounds, warrant, qualifier and rebuttal |
| `/blas:logic` | Proofs, derivations, root-cause analyses | The order of steps, definitions and connectives |
| `/blas:specification` | Specifications, procedures, reference documentation | Lists, tables, numbered steps and requirement keywords |
| `/blas:setup` | Choosing the revision level and tastes | — |

## License

MIT. The pattern list in `skills/essay/patterns.md` is adapted from [blader/humanizer](https://github.com/blader/humanizer); its license is reproduced in [skills/essay/NOTICE.md](./skills/essay/NOTICE.md).
