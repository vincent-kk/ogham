# Directive set maintenance

A set decays when rules pile up beside the rules they replace, and when history leaks into documents that state what is in force.

## While working

Append to the notepad, in one or two sentences, what must not be lost: a user decision, a mistake and its cause, a hard-won fact, a change of plan. Leave the Markdown documents alone mid-task, except `dashboard.md` when the state changes.

## The retrospective

Hold one when a unit of work ends, a full round from planning through rework, before the next begins.

1. Read the notepad and every Markdown document whole.
2. Ask what cost time or came back as a finding, its cause in the way of working and the change that prevents it; and what worked and is to be kept.
3. Rewrite the documents by the rules below: rules go to `principles.md`, the at most five that decide most questions also to `index.md` in one line each; staging and delegation to `orchestration.md`; one stage's procedure to an extension document.
4. Append to the history what may be looked up later, with its reason and `kind`, and refresh `dashboard.md`.
5. Close with `through`, the `at` of the last notepad line you distilled. This removes the notepad lines up to that time and trims an over-long history, `event` lines first. On `rejected` nothing changed: fix every entry in `violations`, settle `displacedUserRules` as below, and close again.

## Rewriting

- A Markdown document is never appended to. Rewrite the sentence that already covers the matter; add one only for an entirely new rule.
- A rule that a later one replaces is deleted, not kept beside it. The later user instruction wins. If you cannot tell which of two is in force, ask the user.
- State each rule once, as a present fact on one line, with no dates and no account of how it arose. A lesson names the failure it prevents or the result that supports it.
- To free space, drop finished work, then merge rules that overlap, generalize rules that differ only in an example, and only then remove the rule of least value.
- Reread the whole document afterwards for repeated rules and inconsistent terms.

## User rules

- Remove or reword a `[user]` rule only after the user agrees, even to free space. A merged rule keeps `[user] ` if any rule it absorbs carries it.
- `displacedUserRules` lists the `[user]` lines missing or reworded since the last close; moving one between documents is no loss. Show the user the list, restore what they want kept, and pass `user_confirmed: true` only after they agree to the rest. It never waives `violations`.
- `.snapshot/` holds the documents as of the last successful close, without the notepad and the history. To restore one, copy it back with file tools; never edit the snapshot.

## When the workflow ends

Propose which knowledge moves to the repository's documents, then propose removing the set. Removal is the user's decision.
