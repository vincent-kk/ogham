import type { IncomingMessage, ServerResponse } from 'node:http';

import { sendJson } from '@ogham/http-kit';

import type { RouteContext } from '../routing/routeContext.js';

import { readSaveBody } from './readSaveBody.js';

/**
 * Persist a save and settle the waiting tool call when the policy applied.
 * A save that landed but left a copy at the other scope answers
 * `Other scope not retired` and keeps the waiter pending.
 *
 * @param ctx - Route context supplying the persist and settle callbacks.
 * @param req - Request carrying the save body.
 * @param res - Response; answered here, including a rejected body or a failed save.
 */
export async function handleSave(
  ctx: RouteContext,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const body = await readSaveBody(req, res);
  if (body === null) return;

  let summary;
  try {
    summary = ctx.persistSave(body);
  } catch (err) {
    sendJson(res, 500, {
      success: false,
      message: `Failed to save settings: ${err instanceof Error ? err.message : String(err)}`,
    });
    return;
  }

  // A stale preview keeps the session waiting while the page replans;
  // settling it as saved would resume setup before the user sees the newer state.
  if (!summary.policy.landed) {
    sendJson(res, 200, {
      success: true,
      message: 'Preview changed',
      policy: summary.policy,
    });
    return;
  }

  if (!summary.policy.applied) {
    sendJson(res, 200, {
      success: true,
      message: 'Other scope not retired',
      policy: summary.policy,
    });
    return;
  }

  ctx.settleSaved(summary);
  sendJson(res, 200, {
    success: true,
    message: 'Saved',
    policy: summary.policy,
  });
}
