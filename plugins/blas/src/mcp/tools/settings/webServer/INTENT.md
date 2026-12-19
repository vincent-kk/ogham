# webServer — Local settings HTTP server

## Purpose

The 127.0.0.1-only HTTP server behind `settings` action `open`. It checks every request with the shared guard, serves the page with state injected, and exposes save and close as settle events that end the tool's bounded long-poll.

## Conventions

- Guard order is loopback Host, one-time token, POST Origin, Content-Type; all four hold even if the token leaks.
- Responses share one shape: `{ success, message?, errors?, ...data }`.
- The preview route and the save route validate through the same `readSaveBody`: a preview that accepts a body the save rejects would show a diff that cannot be applied.
- The save route settles `saved` only when the policy was applied; a stale preview answers `Preview changed` and the waiter stays pending.
- The close route and server shutdown settle `closed`.
- The server closes itself after an idle period, but never while a waiter is pending: a form being edited is not closed under the user.
- Page state enters the HTML through `escapeJsonForHtml`.

## Boundaries

### Always do

- Pass the guard before any business logic runs.
- Reset the idle timer on every request.

### Ask first

- Add a route.
- Change the idle period or the bind address.

### Never do

- Use CORS wildcards or bind beyond 127.0.0.1.
- Keep module-level mutable state; lifecycle is exposed only through the returned closure.
- Echo the token in a response.
