import { applyPolicy, writeConfig } from '../../../../core/index.js';
import type { PolicySource } from '../../../../types/manifest.js';
import type { SaveBody, SaveSummary } from '../types/settingsTypes.js';

/**
 * Persist one save: deploy the policy against the preview revision, then
 * write the configuration only when the new copy landed.
 *
 * This is the one place the browser save and the headless `sync` both reach;
 * both start from an explicit user action. A stale preview leaves the
 * configuration untouched so the page and the deployed file cannot disagree.
 * A copy that could not be removed from the other scope still leaves the
 * chosen scope's file and configuration matching, and two copies on disk.
 *
 * @param projectRoot - Anchor for the project layer and channel.
 * @param source - Manifest and rule-line texts.
 * @param body - Validated save body; a missing revision never applies.
 * @returns The scope, choices, whether the configuration was written, and the deployment result.
 * @throws Error when the selection needs correction or the configuration cannot be written.
 */
export function persistSave(
  projectRoot: string,
  source: PolicySource,
  body: SaveBody,
): SaveSummary {
  const policy = applyPolicy(
    projectRoot,
    source,
    body.scope,
    body.config,
    body.revision ?? null,
  );
  if (policy.landed) writeConfig(projectRoot, body.scope, body.config);
  return {
    scope: body.scope,
    config: body.config,
    configWritten: policy.landed,
    policy,
  };
}
