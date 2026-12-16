# Directive set structure

Write into a set only what this workflow must still know after a compaction. Work in progress stays in the session; what must outlive the workflow goes to the repository's documents.

## Documents

| File               | Holds                                                        | Read                   | Limit        |
| ------------------ | ------------------------------------------------------------ | ---------------------- | ------------ |
| `index.md`         | goal, deciding principles, document table, maintenance rules | injected               | 4,096 bytes  |
| `principles.md`    | rules in force, prohibitions, decisions not to be reopened   | after every compaction | 16,384 bytes |
| `dashboard.md`     | state only: in progress, next, blocked                       | after every compaction | 4,096 bytes  |
| `orchestration.md` | stages and what lets each pass; which agent and model for it | after every compaction | 8,192 bytes  |
| `notepad.jsonl`    | short notes not yet distilled                                | after every compaction | 8,192 bytes  |
| `history.jsonl`    | past events and decisions, with reasons                      | on demand              | 32,768 bytes |

- Create only the documents the set uses; `index.md` alone is enough. A handful of short instructions can do without it: every file is then injected whole.
- Limits are ceilings, not targets: what is read after every compaction costs its size every time. They count UTF-8 bytes; Korean takes three per character.
- In `principles.md` each rule is one list item on one line, starting with `[user] ` if the user stated it or `[agent] ` if you derived it.
- Keep every Markdown line within 400 characters.

An extension document is any other file, for content with no home above, such as one stage's checklist. Name it for what it holds, add its row to `index.md`, and name it in the matching stage of `orchestration.md`. Each holds at most 16,384 bytes, all together at most 65,536 bytes; a violation on file `*` is that total. Append to one with file tools; the runtime appends only to the two logs.

`index.md` must name every other file by its exact path in a single-backtick code span outside code fences; otherwise the file is reported as `unlisted`.

## `index.md` template

List only the documents the set has, and keep the four maintenance rules as written.

```markdown
# <set name>

Scope: <what this workflow covers>.

## Goal

<what done looks like, in two or three sentences>

## Core principles

1. <one line per rule that decides most questions>

## Documents

| File               | Read                                              | Write   |
| ------------------ | ------------------------------------------------- | ------- |
| `principles.md`    | after every compaction                            | rewrite |
| `dashboard.md`     | after every compaction                            | rewrite |
| `orchestration.md` | after every compaction                            | rewrite |
| `notepad.jsonl`    | after every compaction while it has lines         | append  |
| `history.jsonl`    | only when a past decision or event is in question | append  |

## Maintenance

- While working, append one line to `notepad.jsonl` for anything that must not be lost.
- When a unit of work ends (a full round from planning through rework), hold a retrospective: distill the notepad into the documents above, append what happened to `history.jsonl`, refresh `dashboard.md`, then close the retrospective with the runtime's close operation.
- A `rewrite` document is never appended to: read it whole, rewrite the sentence that already covers the matter, and delete a rule that a later one replaces.
- Keep this file within its size limit; what does not fit moves to `principles.md`.
```

## Restructuring an existing set

Only on the user's request. Read every file, then move each rule to its document without rephrasing it; count the rules before and after. Put current state in `dashboard.md` and narrative in `history.jsonl` or nowhere. Delete the originals only after the user confirms the result, then fix every violation `status` reports.
