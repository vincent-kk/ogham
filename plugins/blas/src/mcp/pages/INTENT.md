# pages — Static assets of the settings page

## Purpose

Front-end source root for the browser page the MCP server serves over local HTTP. It holds one page, `settings/`.

## Structure

The empty entry point only marks the boundary of static assets. The runtime reads the built HTML and consumes no TypeScript symbol from here.

## Conventions

- Plain static files: HTML, CSS and one standalone script.
- The page build inlines markup, script and style into one HTML file, so the server needs no asset route.
- The page imports no TypeScript source.

## Boundaries

### Always do

- Keep markup, script and style inlinable into one file.

### Ask first

- Add another page directory, which needs a server route and a build step with it.

### Never do

- Import an npm package or depend on a build step from page code.
- Place server-side logic under pages.
