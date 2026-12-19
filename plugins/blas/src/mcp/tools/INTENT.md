# tools — Settings contract

## Purpose

Provide the `settings` tool contract. It does not inspect or edit application code.

## Conventions

- Browser and headless paths share the same core plan and apply functions.
- A new concern extends the settings actions only when it concerns the writing policy; anything else is a separate tool contract.

## Boundaries

### Always do

- Reuse an existing action before widening the tool surface.

### Ask first

- Add a tool or change an established action contract.

### Never do

- Add code inspection or editing capabilities.
- Require session hooks to invoke the tool.
