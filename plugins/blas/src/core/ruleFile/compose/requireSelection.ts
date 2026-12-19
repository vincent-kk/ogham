import type { BlasConfig } from '../../../types/config.js';
import type { RuleManifest } from '../../../types/manifest.js';

import { resolveSelection } from './resolveSelection.js';

/**
 * Accept a selection for a write only when it needs no correction.
 *
 * @param manifest - Manifest that defines the known tastes and their minimum levels.
 * @param config - Selection about to be deployed.
 * @returns The selection in manifest order.
 * @throws Error listing every warning when any taste or level had to be replaced or dropped.
 */
export function requireSelection(
  manifest: RuleManifest,
  config: BlasConfig,
): BlasConfig {
  const resolved = resolveSelection(manifest, {
    level: config.level,
    tastes: config.tastes,
  });
  if (resolved.warnings.length > 0)
    throw new Error(
      `selection cannot be deployed: ${resolved.warnings.join('; ')}`,
    );
  return resolved.config;
}
