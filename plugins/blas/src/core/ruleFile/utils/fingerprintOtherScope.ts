import { createHash } from 'node:crypto';

import type { ConfigScope } from '@ogham/cross-platform';

import { inspectOtherScope } from './inspectOtherScope.js';
import { readDeployedPolicy } from './readDeployedPolicy.js';
import { resolveRuleTarget } from './resolveRuleTarget.js';

/**
 * Summarize the policy copy at the scope the caller did not choose.
 *
 * Preview and save both call this so a copy that appears or changes between
 * them changes the revision and the save is refused as stale.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param scope - Scope the caller chose; the fingerprint describes the other one.
 * @returns The other copy's path and the sha256 of its text, or the literal `none` when no copy is deployed.
 */
export function fingerprintOtherScope(
  projectRoot: string,
  scope: ConfigScope,
): string {
  const report = inspectOtherScope(projectRoot, scope);
  if (report === null) return 'none';
  const target = resolveRuleTarget(projectRoot, report.scope);
  const text = target && readDeployedPolicy(target, report.target);
  const digest = createHash('sha256')
    .update(text ?? '')
    .digest('hex');
  return `${report.target}:${digest}`;
}
