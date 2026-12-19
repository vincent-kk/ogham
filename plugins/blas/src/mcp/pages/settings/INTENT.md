# settings — Local settings page

## Purpose

Let the user choose the revision level and the writing tastes, and show the exact rule file that saving would deploy. The build inlines static assets; the server supplies current state on every request.

## Structure

The state injection slot must survive minification. The page runs independently of server modules and takes every path, including the rule file target, from the state the server sends.

## Conventions

- The page shows what `/plan` returns. It never composes the rule file and never merges layers.
- The scope toggle selects both the layer that stores the choices and the channel that holds the rule file.
- A taste that the chosen level disables is removed from the selection and shown disabled with its reason.
- Refresh the preview and its revision after every change of scope, level or taste.
- Match the shared settings design language.

## Boundaries

### Always do

- Insert every string through textContent.
- Show the exact preview before saving, and label the save as a move when the preview reports a copy at the other scope.
- Give every choice a visible label and keyboard radio navigation.

### Ask first

- Add a form section or change shared design tokens.

### Never do

- Import server modules or fetch external resources, fonts or CDNs.
- Render unsaved changes as already applied.
