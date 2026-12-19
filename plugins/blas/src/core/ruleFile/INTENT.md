# ruleFile — Writing-policy rule file

## Purpose

Compose the single deployed rule file `blas_writing-policy.md` from the manifest, the rule-line texts and the writer's selection, and reconcile it with the host rule channel of a chosen scope.

## Conventions

- The manifest and the texts are build inputs: a defect in them throws, and the selection resolver never throws.
- Composition is a pure function of source and selection; loading and deploying are separate named functions.
- The deployed file is the truth of what is deployed; no flag or hash is kept elsewhere.

## Boundaries

### Always do

- Pass every selection through `requireSelection` before composing it for a write.
- Deploy to the new location first and retire the other scope second.

### Ask first

- Change the group order, the headers or the line format of the composed file.
- Add a rule-line kind or a scope.

### Never do

- Merge a hand-edited deployed file into the composed text; a save overwrites it.
- Retire a location that resolves to the same path as the one just written.
- Write a rule file outside an explicit user save: a hook, opening the page, a preview and a status read never write one.
