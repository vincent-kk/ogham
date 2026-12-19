import { createHash } from 'node:crypto';

import type { RuleDocumentPlan } from '@ogham/agent-artifacts';

/**
 * Token that binds a plan to the request it answers and the target bytes it saw.
 *
 * @param plan - Plan produced by a rule document manager.
 * @param otherScope - Fingerprint of the other scope's copy (see `fingerprintOtherScope`).
 * @returns A hex digest; it changes when the request, any target file, or the other scope's copy changes.
 */
export function createPlanRevision(
  plan: RuleDocumentPlan,
  otherScope: string,
): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        documents: plan.request.documents,
        desired: [...plan.request.desired].sort(),
        replaceDrift: [...plan.request.replaceDrift].sort(),
        revisions: plan.revisions,
        otherScope,
      }),
    )
    .digest('hex');
}
