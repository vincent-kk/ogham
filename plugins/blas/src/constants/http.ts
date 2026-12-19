/** The settings server binds here and nowhere else. */
export const LOOPBACK_HOST = '127.0.0.1';

/** Settings server routes. The page and the server must agree on these. */
export const Route = {
  ROOT: '/',
  PLAN: '/plan',
  SAVE: '/save',
  CLOSE: '/close',
} as const;

/** HTTP methods the settings server accepts. */
export const HttpMethod = {
  GET: 'GET',
  POST: 'POST',
} as const;

/** Content types the settings server answers with. */
export const ContentType = {
  HTML: 'text/html; charset=utf-8',
} as const;

/**
 * Slot in the settings HTML that the server rewrites with page state on
 * every request.
 *
 * Three artifacts have to agree on this string: the page markup that
 * declares the slot, the handler that substitutes it, and the build
 * script that verifies it survived minification. The handler imports this
 * constant. The markup and the build script cannot, so each repeats the
 * string and the wiring test is what holds them to it.
 */
export const STATE_PLACEHOLDER = '__BLAS_STATE__';

/** Milliseconds without a request after which the settings server closes itself. */
export const SETTINGS_SERVER_IDLE_MS = 300_000;

/** Seconds a settings open call waits when the caller gives no limit. */
export const DEFAULT_WAIT_SECONDS = 300;

/** Largest wait, in seconds, a settings open call accepts. */
export const MAX_WAIT_SECONDS = 600;
