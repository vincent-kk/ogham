import type { ConfigScope } from '@ogham/cross-platform';

import {
  composePolicy,
  getPolicyStatus,
  loadConfigScope,
} from '../../../../core/index.js';
import type { PolicySource } from '../../../../types/manifest.js';
import type {
  LayerReport,
  SettingsPageState,
} from '../types/settingsContract.js';

import { buildSettingsOptions } from './buildSettingsOptions.js';

/**
 * Assemble the state the settings page renders from: both layers with the
 * state of their deployed policy file, and the choices the page offers.
 *
 * The scope the page opens on follows the deployed file, because a
 * configuration file left behind by a scope move says nothing about where
 * the policy lives. Only when no scope is deployed does the configuration
 * snapshot decide.
 *
 * @param projectRoot - Anchor for the project layer and channel.
 * @param source - Manifest and rule-line texts.
 * @returns The state injected into the page as `__BLAS_STATE__`.
 */
export function buildSettingsState(
  projectRoot: string,
  source: PolicySource,
): SettingsPageState {
  const snapshot = loadConfigScope(projectRoot, source.manifest);
  const report = (scope: ConfigScope): LayerReport => {
    const config = snapshot.configByScope[scope];
    const { target, deployed, inSync } = getPolicyStatus(
      projectRoot,
      scope,
      composePolicy(source, config),
    );
    return {
      config,
      configPath: snapshot.paths[scope],
      configExists: snapshot.exists[scope],
      target,
      deployed,
      inSync,
    };
  };
  const layers = { user: report('user'), project: report('project') };
  let initialScope = snapshot.initialScope;
  if (layers.project.deployed) initialScope = 'project';
  else if (layers.user.deployed) initialScope = 'user';
  return {
    projectRoot,
    initialScope,
    layers,
    options: buildSettingsOptions(source.manifest),
    warnings: snapshot.warnings,
  };
}
