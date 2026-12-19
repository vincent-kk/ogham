# mcp — Settings tool surface

## Purpose

Expose the one blas tool, `settings`, over stdio: a browser page for choosing the writing policy and a headless fallback that reaches the same core decisions.

## Conventions

- The tool layer consumes `core` only through its entry point; core never imports from here.
- Resolve project and plugin roots through `@ogham/cross-platform`.
- Reuse `@ogham/http-kit` for the local server's token and Origin checks.
- Serialize compact JSON through `wrapHandler`; return readable errors without terminating the server.

## Boundaries

### Always do

- Keep browser and headless paths on the same core plan and apply functions.
- Require an explicit user action before any rule file is written.

### Ask first

- Add a tool or change the input or output contract of `settings`.

### Never do

- Add code reading, searching or analysis tools.
- Bind the local settings server beyond 127.0.0.1.
- Call the tool from a session hook.
