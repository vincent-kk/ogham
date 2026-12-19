# templates — Deployed rule-line sources

## Purpose

Hold the static sources of the writing policy: one manifest and one one-line text file per rule line. The policy composer reads them; the deployed rule file is composed from the chosen lines and is never copied from here.

## Conventions

- Rule text is English, one line per file, under 1,000 characters.
- The manifest array order is the deploy order inside each scope group.
- The tree holds static files only; no runtime logic.

## Boundaries

### Always do

- Keep the manifest keys and the `rules/*.md` file names identical.
- Keep `grounding` as a note for maintainers; it is never deployed.

### Ask first

- Add a rule line, change its text, or change its scope or minimum level.
- Add a template category beside `rules/`.

### Never do

- Put a value, a threshold or a repository command into a rule line.
- Add a second line of text to a rule file.
