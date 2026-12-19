# settings — Settings page and headless sync

## Purpose

The one MCP surface for choosing the writing policy. The `action` field routes to the browser page or to the headless status, manifest, plan and sync; every path reaches the same core decisions.

## Conventions

- `action` is one of `open`, `status`, `manifest`, `plan`, `sync`, and every response carries the same `action` value as the input.
- `open` uses a 127.0.0.1-only server and a bounded long-poll that propagates `extra.signal`.
- A module-level server singleton resumes a `pending` re-call, opens the browser again after any applied save, and is replaced by a request for another project.
- The module body (`settings.ts`) assembles its child `webServer` and hands it to the open handler as a parameter; helper folders never import it.
- Rule-line text is read again inside every server callback, so a template edit shows on the next page refresh.

## Boundaries

### Always do

- Write the policy only through core `applyPolicy` and the configuration only through core `writeConfig`.
- Round-trip the `/plan` revision to `/save`, and answer a stale one with a fresh preview.

### Ask first

- Add or remove an action, or change an input or output field.
- Change the wait limits.

### Never do

- Call from a session hook.
- Bind beyond 127.0.0.1 or allow wildcard CORS.
- Write a configuration file when the new policy copy did not land.
