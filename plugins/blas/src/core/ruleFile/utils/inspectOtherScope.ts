import {
  type RuleDocumentInspection,
  inspectRuleDocumentStatus,
} from '@ogham/agent-artifacts';
import { type ConfigScope } from '@ogham/cross-platform';

import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { POLICY_FILENAME, POLICY_ID } from '../../../constants/policy.js';
import type { PolicyScopeReport } from '../../../types/policy.js';

import { isSameFile } from './helpers/isSameFile.js';
import { resolveRuleTarget } from './resolveRuleTarget.js';

function inspectScope(
  projectRoot: string,
  scope: ConfigScope,
): RuleDocumentInspection | null {
  const target = resolveRuleTarget(projectRoot, scope);
  if (target === null) return null;
  const document = { id: POLICY_ID, filename: POLICY_FILENAME, content: null };
  return (
    inspectRuleDocumentStatus({ owner: PLUGIN_NAME, target }, [document])[0] ??
    null
  );
}

/**
 * Read what is deployed at the scope the caller did not choose.
 *
 * Reads only; a preview calls this to show what saving would move, and the
 * retire path calls it to decide whether there is anything to remove.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param scope - Scope the caller chose; the report describes the other one.
 * @returns The other scope's report with `removed: false`, or null when that scope has
 *   no channel, holds no policy, or resolves to the same file as the chosen scope (by path, or by the real
 *   location of the parent directory, so a symbolic link counts).
 */
export function inspectOtherScope(
  projectRoot: string,
  scope: ConfigScope,
): PolicyScopeReport | null {
  const other: ConfigScope = scope === 'user' ? 'project' : 'user';
  const inspection = inspectScope(projectRoot, other);
  if (inspection === null || !inspection.deployed) return null;
  const own = inspectScope(projectRoot, scope);
  if (own !== null && isSameFile(own.target, inspection.target)) return null;
  return { scope: other, target: inspection.target, removed: false };
}
