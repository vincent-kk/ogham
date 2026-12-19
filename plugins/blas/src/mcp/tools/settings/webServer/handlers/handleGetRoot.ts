import type { ServerResponse } from 'node:http';

import { escapeJsonForHtml } from '@ogham/http-kit';

import {
  ContentType,
  STATE_PLACEHOLDER,
} from '../../../../../constants/http.js';
import type { RouteContext } from '../routing/routeContext.js';

/** Matches the placeholder with either quote style, as authored or minified. */
const STATE_SLOT = new RegExp(`["']${STATE_PLACEHOLDER}["']`);

/**
 * Answer GET / with the page, its state slot replaced by the current state.
 *
 * @param ctx - Route context supplying the markup and the state loader.
 * @param res - Response to write; it is ended.
 * @throws Error when the state cannot be assembled; nothing has been written then.
 */
export function handleGetRoot(ctx: RouteContext, res: ServerResponse): void {
  const html = ctx.settingsHtml.replace(
    STATE_SLOT,
    escapeJsonForHtml(ctx.loadState()),
  );
  res.writeHead(200, {
    'Content-Type': ContentType.HTML,
    'Content-Length': Buffer.byteLength(html),
  });
  res.end(html);
}
