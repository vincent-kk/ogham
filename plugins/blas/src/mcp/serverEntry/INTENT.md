# serverEntry — MCP server stdio entry

## Purpose

The file esbuild bundles into the stdio executable. It starts the server and reports a boot failure on stderr.

## Structure

The entry point is `serverEntry.ts`, not `index.ts`. esbuild picks the executable by file name, and the empty `index.ts` barrel exposes no runtime symbol.

## Conventions

- It is the only esbuild entry in `scripts/build-mcp-server.mjs`. It runs and reports; assembly policy stays in `server`, so it never forks into two places.
- It reaches the sibling `server` module through that module's entry point.
- A boot failure is logged with `LOG_PREFIX`, then `process.exit(1)`: the exit code is the only signal Claude Code has that the server died.

## Boundaries

### Always do

- Surface a boot failure with a nonzero exit code.
- Start the server through `server`'s entry point.

### Ask first

- Change the failure report format or the exit code; the host that runs the bridge bundle depends on it.

### Never do

- Inline server assembly or tool registration.
- Write the error text without `LOG_PREFIX`.
