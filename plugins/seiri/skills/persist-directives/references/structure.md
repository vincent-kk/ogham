# Directive set structure

Write into a set only what this workflow must still know after a compaction. Work in progress stays in the session; what must outlive the workflow goes to the repository's documents. Keep it short: long directives get skipped.

## Documents

| File               | Holds                                                        | Read                   | Limit        |
| ------------------ | ------------------------------------------------------------ | ---------------------- | ------------ |
| `index.md`         | scope and goal, deciding principles, what to read            | injected               | 2,048 bytes  |
| `principles.md`    | rules in force, prohibitions, decisions not to be reopened   | after every compaction | 4,096 bytes  |
| `dashboard.md`     | state only: in progress, next, blocked                       | after every compaction | 2,048 bytes  |
| `orchestration.md` | stages and what lets each pass; which agent and model for it | after every compaction | 2,048 bytes  |
| `notepad.jsonl`    | short notes not yet distilled                                | after every compaction | 4,096 bytes  |
| `history.jsonl`    | past events and decisions, with reasons                      | on demand              | 16,384 bytes |

- Create only the documents the set uses; `index.md` alone is enough. A handful of short instructions can do without it: every file is then injected whole.
- Limits are ceilings, not targets: what is read after every compaction costs its size every time. They count UTF-8 bytes; Korean takes three per character.
- In `principles.md` each rule is one list item on one line, starting with `[user] ` if the user stated it or `[agent] ` if you derived it.
- Keep every Markdown line within 400 characters.

An extension document is any other file, for content with no home above, such as one stage's checklist. Name it for what it holds, say in `index.md` when to read it, and name it in the matching stage of `orchestration.md`. Each holds at most 8,192 bytes, all together at most 32,768 bytes; a violation on file `*` is that total. The runtime appends only to the two logs; extend any other log with file tools.

`index.md` must name every other file by its exact path in a single-backtick code span outside code fences; otherwise the file is reported as `unlisted`.

## `index.md` template

Name only the documents the set has, and keep the two maintenance rules as written.

```markdown
# <set name>

<what this workflow covers and what done looks like, in two sentences>

## Core principles

1. <at most five rules, one line each>

## Documents

- After every compaction, read `principles.md`, `dashboard.md`, `orchestration.md` and `notepad.jsonl`.
- Only when a past decision is in question, read `history.jsonl`.

## Maintenance

- Append at once to `notepad.jsonl`, through the runtime, anything that must not be lost.
- When a unit of work ends, hold a retrospective with the persist-directives skill.
```

## Restructuring an existing set

Only on the user's request. Read every file, then move each rule to its document without rephrasing it; count the rules before and after. Put current state in `dashboard.md` and narrative in `history.jsonl` or nowhere. Delete the originals only after the user confirms the result, then fix every violation `status` reports.
