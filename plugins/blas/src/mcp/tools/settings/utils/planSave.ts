import { planPolicy } from '../../../../core/index.js';
import type { PolicySource } from '../../../../types/manifest.js';
import type { PolicySyncResult } from '../../../../types/policy.js';
import type { SaveBody } from '../types/settingsTypes.js';

/**
 * Dry-run a save body. Writes nothing, so the page can show what would land
 * in the rule channel, and what a save would retire from the other scope.
 *
 * @param projectRoot - Anchor for the project channel.
 * @param source - Manifest and rule-line texts.
 * @param body - Validated save body; `scope` picks the channel.
 * @returns The plan with the revision a save must carry.
 * @throws Error when the selection needs correction (see `planPolicy`).
 */
export function planSave(
  projectRoot: string,
  source: PolicySource,
  body: SaveBody,
): PolicySyncResult {
  return planPolicy(projectRoot, source, body.scope, body.config);
}
