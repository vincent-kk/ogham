# src — blas implementation

## Purpose

Implement the rule-file composition and deployment, the layered configuration, and the settings tool with its local web page. Repository checks own correctness; this layer owns what is deployed and why it is in sync.

## Structure

The version constant in `version.ts` is generated and must not be edited manually.

## Conventions

- Use ESM imports with .js extensions.
- Use @ogham/cross-platform for path operations and @ogham/agent-artifacts for rule-file writes.
- Public entry points declare named exports.

## Boundaries

### Always do

- Keep new public modules reachable through named exports.
- Keep one constant topic per file under constants.

### Ask first

- Add a module boundary or change a public signature.

### Never do

- Edit generated version constants.
- Put executable logic in types or constants.
- Introduce cycles between core and mcp.
