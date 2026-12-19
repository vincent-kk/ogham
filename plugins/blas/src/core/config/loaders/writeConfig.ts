import { type ConfigScope, writeConfigLayer } from '@ogham/cross-platform';

import type { BlasConfig } from '../../../types/config.js';
import { configLayers } from '../utils/configLayers.js';

/**
 * Persist the writer's choices to one layer and return the path written.
 *
 * The project layer creates `.blas/` with no ignore file: the file is meant
 * to be committed. Called only from the settings save path.
 *
 * @param projectRoot - Directory the caller works in; anchors the project layer.
 * @param scope - Layer to write; the other layer is left untouched.
 * @param config - Selection to store; only `level` and `tastes` are written.
 * @returns Absolute path of the file written.
 * @throws Error when the layer's directory or file cannot be written.
 */
export function writeConfig(
  projectRoot: string,
  scope: ConfigScope,
  config: BlasConfig,
): string {
  return writeConfigLayer(configLayers(projectRoot), scope, {
    level: config.level,
    tastes: config.tastes,
  });
}
