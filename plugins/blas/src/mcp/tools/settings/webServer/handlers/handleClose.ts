import type { ServerResponse } from 'node:http';

import { sendJson } from '@ogham/http-kit';

import type { RouteContext } from '../routing/routeContext.js';

/**
 * Answer POST /close, then stop the server and settle waiters as closed.
 *
 * @param ctx - Route context supplying the shutdown hook.
 * @param res - Response to write; it is ended before the shutdown starts.
 */
export function handleClose(ctx: RouteContext, res: ServerResponse): void {
  sendJson(res, 200, { success: true, message: 'Closing' });
  void ctx.closeServer();
}
