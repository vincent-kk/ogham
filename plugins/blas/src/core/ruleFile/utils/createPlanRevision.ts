import { createHash } from 'node:crypto';

import type { RuleDocumentPlan } from '@ogham/agent-artifacts';

/**
 * Token that binds a plan to the request it answers and the target bytes it saw.
 *
 * @param plan - Plan produced by a rule document manager.
 * @returns A hex digest; it changes when the request or any target file changes.
 */
export function createPlanRevision(plan: RuleDocumentPlan): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        documents: plan.request.documents,
        desired: [...plan.request.desired].sort(),
        replaceDrift: [...plan.request.replaceDrift].sort(),
        revisions: plan.revisions,
      }),
    )
    .digest('hex');
}
