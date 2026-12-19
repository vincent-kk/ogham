# config — Layered writer choices

## Purpose

Read and write the writer's level and taste choices across the user and project configuration layers, and report which layer a settings page should open on.

## Conventions

- A fresh setup starts on the user scope, unlike the other plugins, which start on the project scope. The writing policy is personal by default: the writer's taste should follow them into every repository rather than be committed into one.
- The user view is the user layer alone; the project view is the project layer merged over the user layer, so a project file that sets only the level still inherits the user's tastes.
- Loading never throws: a corrupt or unknown value becomes a default plus a warning. Saving writes only `level` and `tastes`.
- Selections are resolved through the `ruleFile` entry point, never through its internals.

## Boundaries

### Always do

- Anchor the project layer at the repository root so one file serves every subdirectory.
- Let every warning name its layer: a rejected value carries the `user:` or `project:` prefix, and a file that could not be read is named by its path.

### Ask first

- Change which scope a fresh setup opens on.
- Add a persisted key.

### Never do

- Create a `.gitignore` in the project configuration directory; the file is meant to be committed.
- Write to a layer other than the one the caller named.
- Import from `ruleFile` internals or from `mcp`.
