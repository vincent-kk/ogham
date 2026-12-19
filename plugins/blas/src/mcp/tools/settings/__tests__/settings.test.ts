// filid:contract AC-headless
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { POLICY_FILENAME } from '../../../../constants/policy.js';
import { loadPolicySource } from '../../../../core/index.js';
import { handleSettings } from '../settings.js';
import type { SettingsOutput } from '../types/settingsContract.js';
import { buildSettingsState } from '../utils/buildSettingsState.js';

const packageRoot = fileURLToPath(new URL('../../../../../', import.meta.url));
const ENV_KEYS = [
  'CLAUDE_PLUGIN_ROOT',
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'OGHAM_NO_BROWSER',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;
const TASTES = ['full-terms'];

let repo = '';
let stateDir = '';
let codexHome = '';
const saved = new Map<string, string | undefined>();

beforeEach(() => {
  for (const key of ENV_KEYS) saved.set(key, process.env[key]);
  repo = realpathSync(mkdtempSync(join(tmpdir(), 'blas-settings-repo-')));
  mkdirSync(join(repo, '.git'));
  stateDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-settings-state-')));
  codexHome = realpathSync(mkdtempSync(join(tmpdir(), 'blas-settings-codex-')));
  process.env.CLAUDE_PLUGIN_ROOT = packageRoot;
  process.env.CLAUDE_CONFIG_DIR = stateDir;
  process.env.CODEX_HOME = codexHome;
  process.env.OGHAM_NO_BROWSER = '1';
  delete process.env.OGHAM_HOST;
  delete process.env.PLUGIN_DATA;
  delete process.env.ANTIGRAVITY_CONVERSATION_ID;
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = saved.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  for (const dir of [repo, stateDir, codexHome])
    rmSync(dir, { recursive: true, force: true });
});

const userFile = (): string => join(stateDir, 'rules', POLICY_FILENAME);
const projectConfig = (): string => join(repo, '.blas', 'config.json');

type OutputOf<A extends SettingsOutput['action']> =
  SettingsOutput extends infer O
    ? O extends { action: infer Actions }
      ? A extends Actions
        ? O
        : never
      : never
    : never;

function isOutputOf<A extends SettingsOutput['action']>(
  output: SettingsOutput,
  action: A,
): output is OutputOf<A> {
  return output.action === action;
}

function expectAction<A extends SettingsOutput['action']>(
  output: SettingsOutput,
  action: A,
): OutputOf<A> {
  if (!isOutputOf(output, action))
    throw new Error(`expected ${action} output, got ${output.action}`);
  return output;
}

/** Plan then sync one selection, as a headless caller would. */
async function deploy(scope: 'user' | 'project') {
  const selection = {
    project_root: repo,
    scope,
    level: 'copyedit',
    tastes: TASTES,
  } as const;
  const plan = expectAction(
    await handleSettings({ action: 'plan', ...selection }),
    'plan',
  );
  return expectAction(
    await handleSettings({
      action: 'sync',
      ...selection,
      revision: plan.result.revision,
    }),
    'sync',
  );
}

async function status() {
  return expectAction(
    await handleSettings({ action: 'status', project_root: repo }),
    'status',
  );
}

describe('settings tool', () => {
  it('returns the manifest with fourteen rule lines', async () => {
    const output = expectAction(
      await handleSettings({ action: 'manifest', project_root: repo }),
      'manifest',
    );
    expect(output.manifest.lines).toHaveLength(14);
  });

  it('opens a fresh repository on the user scope with nothing deployed', async () => {
    const output = await status();
    expect(output.scope).toBe('user');
    expect(output.layers.user.deployed).toBe(false);
    expect(output.layers.project.deployed).toBe(false);
  });

  it('syncs the previewed revision and reports the layer in sync', async () => {
    const synced = await deploy('user');
    expect(synced.result.applied).toBe(true);
    expect(synced.configWritten).toBe(true);
    expect(existsSync(userFile())).toBe(true);
    const after = await status();
    expect(after.layers.user.inSync).toBe(true);
    expect(after.layers.user.configExists).toBe(true);
  });

  it('refuses a sync without the revision a plan returned', async () => {
    await expect(
      handleSettings({
        action: 'sync',
        project_root: repo,
        scope: 'user',
        level: 'copyedit',
        tastes: TASTES,
      }),
    ).rejects.toThrow('revision from a plan is required for action "sync"');
    expect(existsSync(userFile())).toBe(false);
  });

  it('refuses a plan that omits the tastes', async () => {
    await expect(
      handleSettings({
        action: 'plan',
        project_root: repo,
        scope: 'user',
        level: 'copyedit',
      }),
    ).rejects.toThrow('scope, level and tastes are required for action "plan"');
  });

  it('retires the user copy when the policy moves to the project scope', async () => {
    await deploy('user');
    const moved = await deploy('project');
    expect(moved.result.otherScope?.removed).toBe(true);
    expect(existsSync(userFile())).toBe(false);
    expect(existsSync(projectConfig())).toBe(true);
  });

  it('opens on the deployed scope after a move back although the project config remains', async () => {
    await deploy('project');
    await deploy('user');
    const output = await status();
    expect(existsSync(projectConfig())).toBe(true);
    expect(output.scope).toBe('user');
    expect(output.layers.user.deployed).toBe(true);
    expect(output.layers.project.deployed).toBe(false);
    expect(output.layers.project.configExists).toBe(true);
  });

  it('opens on the project scope when both scopes hold a copy', async () => {
    await deploy('user');
    const projectFile = join(repo, '.claude', 'rules', POLICY_FILENAME);
    mkdirSync(dirname(projectFile), { recursive: true });
    copyFileSync(userFile(), projectFile);
    const output = await status();
    expect(output.layers.user.deployed).toBe(true);
    expect(output.layers.project.deployed).toBe(true);
    expect(output.scope).toBe('project');
  });

  it('passes the messages of an unreadable layer through unchanged', async () => {
    mkdirSync(dirname(projectConfig()), { recursive: true });
    writeFileSync(projectConfig(), '{not json');
    const { warnings } = await status();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain(projectConfig());
  });

  it('lists four levels and six tastes with a minimum level on three', () => {
    const state = buildSettingsState(repo, loadPolicySource(packageRoot));
    expect(state.options.levels.map((level) => level.value)).toEqual([
      'proofread',
      'copyedit',
      'line-edit',
      'rewrite',
    ]);
    expect(state.options.tastes).toHaveLength(6);
    expect(
      state.options.tastes.filter((taste) => taste.minLevel === 'copyedit'),
    ).toHaveLength(3);
  });
});
