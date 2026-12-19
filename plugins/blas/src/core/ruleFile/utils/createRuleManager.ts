import {
  type RuleDocumentManager,
  createRuleDocumentManager,
} from '@ogham/agent-artifacts';
import type { ConfigScope } from '@ogham/cross-platform';

import { PLUGIN_NAME } from '../../../constants/plugin.js';

import { resolveRuleTarget } from './resolveRuleTarget.js';

/**
 * Rule document manager bound to one scope's channel.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param scope - Scope whose channel to manage.
 * @returns The manager, or null when the runtime host has no rule channel.
 */
export function createRuleManager(
  projectRoot: string,
  scope: ConfigScope,
): RuleDocumentManager | null {
  const target = resolveRuleTarget(projectRoot, scope);
  if (target === null) return null;
  return createRuleDocumentManager({ owner: PLUGIN_NAME, target });
}
