import type { IncomingMessage, ServerResponse } from 'node:http';

import { sendJson } from '@ogham/http-kit';

import type { RouteContext } from '../routing/routeContext.js';

import { readSaveBody } from './readSaveBody.js';

/**
 * Preview what saving would do to the rule channel, writing nothing.
 *
 * The policy becomes a standing instruction the model reads every session,
 * so the user sees it before it lands. The preview runs the same decision
 * as the save, so it cannot promise what the save would not do.
 *
 * @param ctx - Route context supplying the plan callback.
 * @param req - Request carrying the save body.
 * @param res - Response; answered here, including a rejected body.
 * @throws Error when the selection cannot be composed; the router answers 500.
 */
export async function handlePlan(
  ctx: RouteContext,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const body = await readSaveBody(req, res);
  if (body === null) return;

  sendJson(res, 200, { success: true, policy: ctx.planSave(body) });
}
