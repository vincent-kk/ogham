import type { IncomingMessage, ServerResponse } from 'node:http';

import { describeBodyError, parseBody, sendJson } from '@ogham/http-kit';

import { type SaveBody, SaveBodySchema } from '../../types/settingsTypes.js';

/**
 * Parse and validate a /plan or /save body, answering the client itself
 * on rejection.
 *
 * Shared by both endpoints on purpose: a preview that accepted a body the
 * save would reject could show a result that can never be applied.
 *
 * @param req - Request whose JSON body is read.
 * @param res - Response written only when the body is rejected.
 * @returns The validated body, or `null` once a response has been sent.
 */
export async function readSaveBody(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<SaveBody | null> {
  let raw: unknown;
  try {
    raw = await parseBody(req);
  } catch (err) {
    const { status, message } = describeBodyError(err);
    sendJson(res, status, { success: false, message });
    return null;
  }

  const parsed = SaveBodySchema.safeParse(raw);
  if (!parsed.success) {
    sendJson(res, 400, {
      success: false,
      message: 'Settings validation failed',
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`,
      ),
    });
    return null;
  }

  return parsed.data;
}
