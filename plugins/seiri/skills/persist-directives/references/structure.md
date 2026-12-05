# Directive set structure

Read this when you create a set, restructure one, or add or split a document.

## What belongs in a set

Three layers of record exist, and a set is the middle one.

| Layer                | Lives as long as    | Holds                                                         |
| -------------------- | ------------------- | ------------------------------------------------------------- |
| Repository documents | the repository      | what the whole repository keeps consistent                    |
| Directive set        | one workflow        | what one agent must still know after every context compaction |
| Session context      | the next compaction | the work in progress                                          |

Write into a set only what this workflow needs. Knowledge that must outlive the workflow goes to the repository's documents, and the set is removed when the work lands.

## Documents

| File               | Read                                                          | Write                                            | Limit        |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------ | ------------ |
| `index.md`         | injected whole after a compaction, when it fits               | rewrite                                          | 4,096 bytes  |
| `principles.md`    | after every compaction                                        | rewrite                                          | 16,384 bytes |
| `dashboard.md`     | after every compaction                                        | rewrite                                          | 4,096 bytes  |
| `orchestration.md` | after every compaction                                        | rewrite                                          | 8,192 bytes  |
| `notepad.jsonl`    | after every compaction while it has lines; at a retrospective | append, then cleared when the retrospective ends | 8,192 bytes  |
| `history.jsonl`    | only when a past decision or event is in question             | append                                           | 32,768 bytes |

- **`index.md`** is the entry: the goal, the few principles that decide most questions, the document table, and the maintenance rules. Nothing else. It is the only document injected after a compaction, and only while it and the other bound sets fit the budget; the others are read.
- **`principles.md`** holds what the agent judges by: the principles and prohibitions that did not fit the entry, and decisions that are not to be reopened. Every sentence is a rule in force. Prohibitions that apply to every task live here and nowhere else. Each rule is one list item on one line, starting with `[user] ` for a rule the user stated or `[agent] ` for one the agent derived; the source mark is how a retrospective tells which rules only the user may remove.
- **`orchestration.md`** holds the main procedure and who runs it: the stages in order, one line per stage stating what lets it pass, and the name of the extension document that holds the detail; and which agent and model suit which kind of work. It has no other prescribed format.
- **`dashboard.md`** holds the state of the work: in progress, next, blocked. State only, never rules.
- **`history.jsonl`** is the one place a record of events and decisions is kept, so that history does not spread into the other documents. One JSON object per line.
- **`notepad.jsonl`** takes short notes during the work, before they are distilled, so that a compaction cannot lose them.

A set holds only the documents it uses; `index.md` alone is a complete structured set. A set without `index.md` is valid too: it is unstructured, every file is injected or reread whole, and it suits a handful of short instructions.

`rewrite` means the document is read whole and kept consistent, never appended to. `append` means lines are only ever added. For `notepad.jsonl` and `history.jsonl` the runtime's append operation writes the line as `{"at": "<UTC time>", "text": "<entry>"}` and stamps the time, adding `"kind"` to a history line (required: `event`, `decision`, `removal` or `abandoned`) and `"origin"` to a notepad line (optional: `user` or `agent`); it takes those two files only, and a nonblank entry of at most 4,096 characters (UTF-16 code units, so an emoji counts as two).

## Extension documents

Add a document when a kind of content has no home in the table above, for example checklists of experience per stage. An extension document is any file that is not one of the six documents above, in a subdirectory or not. Each holds at most 16,384 bytes and all of them together at most 65,536 bytes. It holds a procedure or condition tied to one stage, and the matching stage in `orchestration.md` names it; a prohibition that applies to every task stays in `principles.md`. Name it for what it holds, and add a row to the `Documents` table in `index.md`: the file, when to read it, and whether it is `rewrite` or `append`. An extension document marked `append` is appended to with file tools, since the runtime appends only to the notepad and the history.

The entry names a file by writing its exact path in a code span, as the table does; a mention in running text does not count. A file of the set that the entry does not name is reported as `unlisted`. A Markdown file the entry names that does not exist is reported as `missing`, except `principles.md`, `dashboard.md` and `orchestration.md`, which a set creates when it first needs them, and paths that lead outside the set. `index.md` itself needs no row. Text inside a fenced code block names nothing. The check reads code spans with a simple scan, not a full Markdown parser, so keep each reference on one line as a plain single-backtick span; unusual Markdown around it can make a report wrong. The byte limits are measured from the files and do not depend on this.

Four more violations exist: `invalid_line` for a line of `notepad.jsonl` or `history.jsonl` that is not a JSON object; `long_line` for a line of a Markdown document, outside fenced code blocks, of more than 400 characters (counted as Unicode code points), reported once per file for its longest line; `untagged` for list items of `principles.md` that do not start with `[user] ` or `[agent] `, reported once with the first line and the count; and `unreadable` for a Markdown document or one of the two records when the runtime is refused access to it. The size violation of the extension documents together is reported under the file `*`.

The runtime owns `.snapshot/` in the set directory: it is not a document, needs no row in `index.md` and is never edited; it is read only to restore a document, as `maintenance.md` describes.

## Limits

Limits are counted in UTF-8 bytes and are the same on every host. The documents read whole after a compaction have the tighter limits, since their sum is what each compaction costs; the history and the extension documents are searched rather than read whole, so theirs are larger. Text outside ASCII takes more bytes per character (three for Korean), so less of it fits. Nothing blocks an oversized write: the `status` and `bind` replies list the violation, and an `index.md` over its limit is not injected after compaction; the session is told to read it instead. The same fallback applies when the bound sets together exceed the host's budget, even if each entry is within its limit, so `bind`'s `estimatedMode` is an estimate.

## `index.md` template

```markdown
# <set name>

Scope: <what this workflow covers>. Working knowledge for this workflow only; what must outlive it goes to the repository's documents.

## Goal

<what done looks like, in two or three sentences>

## Core principles

1. <one line per rule that decides most questions; detail lives in `principles.md`>

## Documents

| File               | Read                                              | Write   |
| ------------------ | ------------------------------------------------- | ------- |
| `principles.md`    | after every compaction                            | rewrite |
| `dashboard.md`     | after every compaction                            | rewrite |
| `notepad.jsonl`    | after every compaction while it has lines         | append  |
| `orchestration.md` | after every compaction                            | rewrite |
| `history.jsonl`    | only when a past decision or event is in question | append  |

## Maintenance

- While working, append one line to `notepad.jsonl` for anything that must not be lost.
- When a unit of work ends (a full round from planning through rework), hold a retrospective: distill the notepad into the documents above, append what happened to `history.jsonl`, refresh `dashboard.md`, then close the retrospective with the runtime's close operation.
- A `rewrite` document is never appended to: read it whole, rewrite the sentence that already covers the matter, and delete a rule that a later one replaces.
- Keep this file within its size limit; what does not fit moves to `principles.md`.
```

Keep the four maintenance rules as written, and list in the table only the documents the set has.

## Restructuring an existing set

Do this only on the user's request.

1. Read every file of the set.
2. Sort each rule into the document the table above assigns it. Move sentences rather than rephrasing them, and lose none: count the rules before and after.
3. Put the current state of the work in `dashboard.md`, and narrative about how a rule arose in `history.jsonl` or nowhere.
4. Keep the original files until the user confirms the result, then delete them.
5. Check the set's status and fix every violation.
