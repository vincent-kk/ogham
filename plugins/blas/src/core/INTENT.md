# core — Policy state

## Purpose

Own what blas deploys and why it is in sync: the composed writing-policy rule file and, beside it, the layered configuration that records the writer's choices.

## Conventions

- Each child fractal is crossed through its entry point only.
- Shared helpers sit at their users' lowest common owner; a helper with one user stays with that user.

## Boundaries

### Always do

- Keep composition pure and keep every write behind a named deploy function.

### Ask first

- Introduce another kind of persisted state.
- Change a signature that the settings tool consumes.

### Never do

- Import from `mcp`; the tool layer depends on core, never the reverse.
- Mirror the deployed file's state into configuration.
