import { pluginRoot, projectRoot } from '@ogham/cross-platform';

import { loadPolicySource, planPolicy } from '../../../../core/index.js';
import type {
  SettingsInput,
  SettingsOutput,
} from '../types/settingsContract.js';
import { buildSettingsState } from '../utils/buildSettingsState.js';
import { persistSave } from '../utils/persistSave.js';

/**
 * Run one headless action: `manifest`, `status`, `plan` or `sync`.
 *
 * The settings page is the interactive path; these actions serve hosts
 * without a browser and scripted setup. `plan` answers the same question as
 * `sync` without writing, and `sync` goes through the function the browser
 * save uses, so both paths write the same files.
 *
 * @param input - Tool input; `plan` and `sync` need scope, level and tastes
 *   (an empty `tastes` array selects none), and `sync` needs the revision a plan returned.
 * @returns Output whose `action` repeats the input's.
 * @throws Error when the plugin directory cannot be located, a required
 *   field is missing, or the selection needs correction.
 */
export function runHeadlessAction(input: SettingsInput): SettingsOutput {
  const root = projectRoot(input.project_root);
  const plugin = pluginRoot();
  if (plugin === null)
    throw new Error(
      'Cannot locate the blas plugin directory, so the rule lines it ships are unreachable.',
    );
  const source = loadPolicySource(plugin);

  if (input.action === 'manifest')
    return { action: 'manifest', manifest: source.manifest };

  if (input.action === 'status') {
    const state = buildSettingsState(root, source);
    return {
      action: 'status',
      scope: state.initialScope,
      layers: state.layers,
      warnings: state.warnings,
    };
  }

  const { scope, level, tastes, revision } = input;
  if (scope == null || level == null || tastes == null)
    throw new Error(
      `scope, level and tastes are required for action "${input.action}"`,
    );
  const config = { level, tastes };

  if (input.action === 'plan')
    return {
      action: 'plan',
      scope,
      config,
      configWritten: false,
      result: planPolicy(root, source, scope, config),
    };

  if (typeof revision !== 'string')
    throw new Error('revision from a plan is required for action "sync"');
  const summary = persistSave(root, source, { scope, config, revision });
  return {
    action: 'sync',
    scope,
    config,
    configWritten: summary.configWritten,
    result: summary.policy,
  };
}
