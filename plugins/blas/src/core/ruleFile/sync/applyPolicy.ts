import type { ArtifactApplyResult } from '@ogham/agent-artifacts';
import type { ConfigScope } from '@ogham/cross-platform';

import { POLICY_ID } from '../../../constants/policy.js';
import type { BlasConfig } from '../../../types/config.js';
import type { PolicySource } from '../../../types/manifest.js';
import type { PolicySyncResult } from '../../../types/policy.js';
import { composePolicy } from '../compose/composePolicy.js';
import { requireSelection } from '../compose/requireSelection.js';
import { getPolicyStatus } from '../status/getPolicyStatus.js';
import { createPlanRevision } from '../utils/createPlanRevision.js';
import { createPolicyRequest } from '../utils/createPolicyRequest.js';
import { createRuleManager } from '../utils/createRuleManager.js';
import { fingerprintOtherScope } from '../utils/fingerprintOtherScope.js';
import { retireOtherScope } from '../utils/retireOtherScope.js';

import { planPolicy } from './planPolicy.js';

function hasLanded(applied: ArtifactApplyResult): boolean {
  const action = applied.outcomes.find((o) => o.id === POLICY_ID)?.action;
  return (
    !applied.partialFailures?.length &&
    (action === 'copy' ||
      action === 'update' ||
      action === 'unchanged' ||
      action === 'relocate')
  );
}

/**
 * Deploy the composed policy to one scope, then retire the other scope's copy.
 *
 * Only setup surfaces call this: the settings save and its headless action.
 * A stale or missing revision writes nothing. A failed write never retires
 * the other scope.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param source - Manifest and rule-line texts.
 * @param scope - Scope to deploy to.
 * @param config - Selection to compose.
 * @param revision - Revision from the preview the user approved; null never matches.
 * @returns `landed` true when the new copy was written; `applied` true only when, in addition, no copy remains at the other scope.
 * @throws Error when the selection carries a warning (see `requireSelection`).
 */
export function applyPolicy(
  projectRoot: string,
  source: PolicySource,
  scope: ConfigScope,
  config: BlasConfig,
  revision: string | null,
): PolicySyncResult {
  const composed = composePolicy(
    source,
    requireSelection(source.manifest, config),
  );
  const manager = createRuleManager(projectRoot, scope);
  if (manager === null) return planPolicy(projectRoot, source, scope, config);

  const request = createPolicyRequest(composed);
  const plan = manager.plan(request);
  const status = getPolicyStatus(projectRoot, scope, composed);
  const base = {
    composed,
    deployed: status.deployedText,
    target: status.target,
  };
  const current = createPlanRevision(
    plan,
    fingerprintOtherScope(projectRoot, scope),
  );
  if (revision !== current)
    return {
      ...base,
      landed: false,
      applied: false,
      outcomes: plan.outcomes.map((outcome) => ({
        id: outcome.id,
        action: 'conflict',
        target: outcome.target,
        reason: 'preview is stale; refresh before saving',
      })),
      revision: current,
    };

  const applied = manager.apply(plan);
  if (!hasLanded(applied))
    return {
      ...base,
      landed: false,
      applied: false,
      outcomes: applied.outcomes,
      ...(applied.partialFailures === undefined
        ? {}
        : { partialFailures: applied.partialFailures }),
    };

  const otherScope = retireOtherScope(projectRoot, scope);
  return {
    ...base,
    landed: true,
    applied:
      otherScope === null ||
      (otherScope.removed && !otherScope.partialFailures?.length),
    outcomes: applied.outcomes,
    revision: createPlanRevision(
      manager.plan(request),
      fingerprintOtherScope(projectRoot, scope),
    ),
    ...(otherScope === null ? {} : { otherScope }),
  };
}
