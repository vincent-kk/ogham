import { inspectRuleDocumentStatus } from '@ogham/agent-artifacts';
import type { ConfigScope } from '@ogham/cross-platform';

import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { POLICY_FILENAME, POLICY_ID } from '../../../constants/policy.js';
import type { PolicyLayerStatus } from '../../../types/policy.js';
import { readDeployedPolicy } from '../utils/readDeployedPolicy.js';
import { resolveRuleTarget } from '../utils/resolveRuleTarget.js';

/**
 * Report whether the policy is deployed at a scope and matches the composed text.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param scope - Scope whose channel is inspected.
 * @param composed - Text the deployed file is expected to equal.
 * @returns The scope's status; `inSync` is true only where the host reads the copy (a codex section shadowed by a non-empty override file is not); target null and everything false when the host has no rule channel. Reads only.
 */
export function getPolicyStatus(
  projectRoot: string,
  scope: ConfigScope,
  composed: string,
): PolicyLayerStatus {
  const target = resolveRuleTarget(projectRoot, scope);
  if (target === null)
    return { target: null, deployed: false, inSync: false, deployedText: null };

  const document = {
    id: POLICY_ID,
    filename: POLICY_FILENAME,
    content: composed,
  };
  const [inspection] = inspectRuleDocumentStatus(
    { owner: PLUGIN_NAME, target },
    [document],
  );
  if (inspection === undefined)
    return { target: null, deployed: false, inSync: false, deployedText: null };
  return {
    target: inspection.target,
    deployed: inspection.deployed,
    inSync: inspection.activeInSync,
    deployedText: readDeployedPolicy(target, inspection.target),
  };
}
