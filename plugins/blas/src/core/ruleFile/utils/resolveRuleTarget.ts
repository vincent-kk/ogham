import {
  type DirectoryRuleTarget,
  type SectionArtifactTarget,
  resolveProjectRuleTarget,
  resolveUserRuleTarget,
} from '@ogham/agent-artifacts';
import type { ConfigScope } from '@ogham/cross-platform';

import { findRepoRoot } from '../../utils/findRepoRoot.js';

import { resolveArtifactHost } from './resolveArtifactHost.js';

/**
 * Where the policy file lives for the chosen scope.
 *
 * @param projectRoot - Anchor for the project channel; unused under `user`.
 * @param scope - `project` writes the repository channel at its git root; `user`
 *   writes the host state root, where the rules reach every project.
 * @returns The resolved target, or null when the runtime host has no rule channel.
 */
export function resolveRuleTarget(
  projectRoot: string,
  scope: ConfigScope,
): DirectoryRuleTarget | SectionArtifactTarget | null {
  const host = resolveArtifactHost();
  if (host === null) return null;
  return scope === 'user'
    ? resolveUserRuleTarget({ host })
    : resolveProjectRuleTarget({
        host,
        projectRoot: findRepoRoot(projectRoot),
      });
}
