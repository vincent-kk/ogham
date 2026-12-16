---
name: persist-directives
user-invocable: true
description: 'Keep working directives for a long workflow across context compactions: create or reconnect a directive set, maintain its documents, or manage its binding.'
argument-hint: '[set | on SET | off SET | status SET | remove SET | instructions]'
version: '0.2.0'
complexity: simple
plugin: seiri
---

# persist-directives

<!-- ogham-mcp-tools:seiri -->

A directive set is the working knowledge one agent carries through one long workflow, across every compaction. It lives in `.seiri/directives/<set>/` under the absolute repository root, with a kebab-case name. The runtime owns the binding record, the lock and `.snapshot/`; the other files are yours and the user's to write.

## Who starts what

- Only on the user's request: create a set, restructure one that has no `index.md`, `remove` a set, bind with scope `all`.
- On your own, for a bound set that has an `index.md`: hold retrospectives, split or add documents, fix reported violations.

## Connect a set

1. For an existing set name, read its `index.md` and the documents it marks as read after compaction. Without an `index.md`, read every directive file, skipping binding records, locks, temporary files and symbolic links. Otherwise create the set as [structure](references/structure.md) describes, from the user's instructions; if they gave no text, draft it from the conversation and confirm it before writing.
2. Bind with `mcp__plugin_seiri_tools__runtime({ action: "directives", directives_op: "bind", project_root, set, scope })`. Use `session` unless the user requests `all`, which covers every main session in this checkout. Repeat any ignore warning: it means the set could be committed.
3. On `accepted`, look for the native `[seiri] Directives <set> bound (scope <scope>, <n> files)` acknowledgment. Without it, report that the set did not bind.
4. On `dial_low`, tell the user the files are saved but the dial prevents binding and injection. Ask them to raise it to at least `standard` and rerun this skill with the set name. Leave the dial unchanged.

After compaction the hook injects `index.md` and names what to read next. When an `index.md` is over its limit or the bound sets exceed the budget, it gives only the set directories: read `index.md` there, or every directive file where there is none.

## Maintain a set

Read [maintenance](references/maintenance.md) before a retrospective or any edit to a set, and [structure](references/structure.md) before adding or splitting a document.

- Extend a log with `directives_op: "append"`, `log` and `text`, never by hand. A `history` line needs `kind`; mark a `notepad` line the user decided with `origin: "user"`.
- End every retrospective with `directives_op: "close"`.

## Manage a set

For `on SET`, `off SET`, `status SET` or `remove SET`, pass that operation as `directives_op` with `project_root` and `set`, and report the result, including a low dial. `remove` deletes the files and the binding. Leave host configuration untouched.
