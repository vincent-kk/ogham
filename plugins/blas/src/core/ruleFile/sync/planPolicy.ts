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
import { inspectOtherScope } from '../utils/inspectOtherScope.js';

/**
 * Dry-run a deployment against one scope's rule channel without writing.
 *
 * The result carries the revision that `applyPolicy` must receive, and an
 * `otherScope` report so the preview shows what a save would retire.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param source - Manifest and rule-line texts.
 * @param scope - Scope to deploy to.
 * @param config - Selection to compose.
 * @returns The planned outcomes and revision; an `unsupported` outcome when the host has no rule channel.
 * @throws Error when the selection carries a warning (see `requireSelection`).
 */
export function planPolicy(
  projectRoot: string,
  source: PolicySource,
  scope: ConfigScope,
  config: BlasConfig,
): PolicySyncResult {
  const composed = composePolicy(
    source,
    requireSelection(source.manifest, config),
  );
  const manager = createRuleManager(projectRoot, scope);
  if (manager === null)
    return {
      landed: false,
      applied: false,
      outcomes: [
        {
          id: POLICY_ID,
          action: 'unsupported',
          target: '',
          reason: 'runtime host is unsupported for rule document deployment',
        },
      ],
      composed,
      deployed: null,
      target: null,
    };

  const plan = manager.plan(createPolicyRequest(composed));
  const status = getPolicyStatus(projectRoot, scope, composed);
  const otherScope = inspectOtherScope(projectRoot, scope);
  return {
    landed: false,
    applied: false,
    outcomes: plan.outcomes,
    composed,
    deployed: status.deployedText,
    target: status.target,
    revision: createPlanRevision(
      plan,
      fingerprintOtherScope(projectRoot, scope),
    ),
    ...(otherScope === null ? {} : { otherScope }),
  };
}
