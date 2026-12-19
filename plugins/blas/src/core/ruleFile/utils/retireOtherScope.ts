import type { ConfigScope } from '@ogham/cross-platform';

import { POLICY_FILENAME, POLICY_ID } from '../../../constants/policy.js';
import type { PolicyScopeReport } from '../../../types/policy.js';

import { createRuleManager } from './createRuleManager.js';
import { inspectOtherScope } from './inspectOtherScope.js';

/**
 * Remove the policy from the scope the caller did not choose.
 *
 * Call this after the chosen scope has been written: the reverse order leaves
 * a window where a failure has removed the old copy without writing the new one.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param scope - Scope that was written; the other one is emptied.
 * @returns The other scope's report with `removed` and any partial failures, or null
 *   when there was nothing to retire or both scopes resolve to the same file.
 */
export function retireOtherScope(
  projectRoot: string,
  scope: ConfigScope,
): PolicyScopeReport | null {
  const report = inspectOtherScope(projectRoot, scope);
  const manager = report && createRuleManager(projectRoot, report.scope);
  if (report === null || !manager) return null;

  const document = { id: POLICY_ID, filename: POLICY_FILENAME, content: null };
  const applied = manager.apply(
    manager.plan({
      documents: [document],
      desired: new Set<string>(),
      replaceDrift: new Set<string>(),
    }),
  );
  return {
    ...report,
    removed: applied.outcomes.some(
      (outcome) => outcome.id === POLICY_ID && outcome.action === 'remove',
    ),
    ...(applied.partialFailures === undefined
      ? {}
      : { partialFailures: applied.partialFailures }),
  };
}
