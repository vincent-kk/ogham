# server — MCP assembly

## Purpose

Register the single `settings` tool and expose it over stdio. Every registered schema costs host context whether or not it is called, so the surface stays at one tool.

## Conventions

- The tool name comes from constants/toolNames.ts.
- The description states when to prefer the browser action and which actions are the headless fallback.
- `wrapHandler` converts thrown errors into compact error results instead of ending the server.

## Boundaries

### Always do

- Describe every non-obvious input field in its schema.
- Update the consuming skills when the tool contract changes.

### Ask first

- Register another tool or change response serialization.

### Never do

- Register code search or analysis tools.
- Put handler logic in the registration; handlers belong to `tools`.
