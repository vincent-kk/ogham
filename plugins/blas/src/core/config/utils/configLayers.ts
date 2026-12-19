import {
  type ConfigLayerPaths,
  resolveConfigLayers,
} from '@ogham/cross-platform';

import { CONFIG_DIR, CONFIG_FILE } from '../../../constants/files.js';
import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { findRepoRoot } from '../../utils/findRepoRoot.js';

/**
 * Both configuration files' absolute paths for a project.
 *
 * The project layer is anchored at the repository root, not at the caller's
 * directory, so a file a team commits applies from every subdirectory of the
 * checkout. The user layer sits in the host state root and applies to every
 * project the person opens.
 *
 * @param projectRoot - Directory the caller works in; the repository root is found from it.
 * @returns The user and project layer file paths.
 */
export function configLayers(projectRoot: string): ConfigLayerPaths {
  return resolveConfigLayers({
    pluginName: PLUGIN_NAME,
    projectRoot: findRepoRoot(projectRoot),
    projectDirName: CONFIG_DIR,
    fileName: CONFIG_FILE,
  });
}
