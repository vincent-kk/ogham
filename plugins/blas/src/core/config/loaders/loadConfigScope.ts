import {
  type ConfigLayerPaths,
  type ConfigScope,
  buildConfigScopeState,
  resolveInitialConfigScope,
} from '@ogham/cross-platform';

import type { BlasConfig } from '../../../types/config.js';
import type { RuleManifest } from '../../../types/manifest.js';
import { resolveSelection } from '../../ruleFile/index.js';
import { configLayers } from '../utils/configLayers.js';

/** Both configuration layers resolved into usable selections. */
export interface ConfigScopeSnapshot {
  /** Absolute paths of the two layer files. */
  paths: ConfigLayerPaths;
  /** Whether each layer file exists and parsed. */
  exists: { user: boolean; project: boolean };
  /** Selection each scope shows: the user layer alone, and the project layer merged over it. */
  configByScope: { user: BlasConfig; project: BlasConfig };
  /** Scope a settings page opens on; a fresh setup opens on the user scope. */
  initialScope: ConfigScope;
  /** Messages about unreadable layers and replaced or dropped values. */
  warnings: string[];
}

/**
 * Read both layers and resolve each scope's selection.
 *
 * @param projectRoot - Directory the caller works in; anchors the project layer.
 * @param manifest - Manifest that defines the known tastes and levels.
 * @returns The snapshot; defects in a layer become defaults plus warnings. Never throws.
 */
export function loadConfigScope(
  projectRoot: string,
  manifest: RuleManifest,
): ConfigScopeSnapshot {
  const state = buildConfigScopeState(configLayers(projectRoot));
  const user = resolveSelection(manifest, state.layers.user ?? {});
  const project = resolveSelection(manifest, state.effective);
  const projectLayer = state.layers.project ?? {};
  // The project's own tastes are judged at the level in effect, which it may
  // inherit; its own level is judged by the value it states.
  const projectOwn = [
    ...resolveSelection(manifest, { level: projectLayer.level }).warnings,
    ...resolveSelection(manifest, {
      level: project.config.level,
      tastes: projectLayer.tastes,
    }).warnings,
  ];
  return {
    paths: state.paths,
    exists: {
      user: state.layers.user !== null,
      project: state.layers.project !== null,
    },
    configByScope: { user: user.config, project: project.config },
    initialScope: resolveInitialConfigScope(state.layers, 'user'),
    warnings: [
      ...state.warnings,
      ...user.warnings.map((warning) => `user: ${warning}`),
      ...(state.layers.project === null
        ? []
        : project.warnings
            .filter(
              (warning) =>
                !user.warnings.includes(warning) ||
                projectOwn.includes(warning),
            )
            .map((warning) => `project: ${warning}`)),
    ],
  };
}
