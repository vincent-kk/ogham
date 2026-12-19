import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

import { handleSettings } from '../src/index.js';

// The tool must not spawn a real tab, and the manifest and rule texts come
// from the plugin root the MCP host normally injects.
const PKG_ROOT = process.cwd();
process.env.OGHAM_NO_BROWSER = '1';
process.env.CLAUDE_PLUGIN_ROOT = PKG_ROOT;

export const POLICY_FILE = 'blas_writing-policy.md';
const PLAN_TASTES = ['full-terms'];

/** Directories and page address of the running test; replaced before each one. */
export const session = {
  /** Workspace the page edits. */
  projectDir: '',
  /** Stand-in for the Claude state directory. */
  stateDir: '',
  /** Stand-in for the Codex home directory. */
  codexDir: '',
  /** Address of the running settings server, or null when none runs. */
  activeUrl: null as string | null,
};
const HOST_ENV_KEYS = [
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;
const savedEnv = new Map<string, string | undefined>();

/** Text of one shipped rule line. */
export function readRuleText(key: string): string {
  return readFileSync(
    join(PKG_ROOT, 'templates', 'rules', `${key}.md`),
    'utf8',
  ).trim();
}

/** Where the user scope deploys the rule file. */
export const userFile = (): string =>
  join(session.stateDir, 'rules', POLICY_FILE);
/** Where the project scope deploys the rule file. */
export const projectFile = (): string =>
  join(session.projectDir, '.claude', 'rules', POLICY_FILE);

/** Start a session: a 1s call surfaces the URL (pending), leaving the server
 *  running so the test can attach a browser and a real long-poll. */
export async function openSession(dir: string): Promise<string> {
  const out = await handleSettings({
    action: 'open',
    project_root: dir,
    wait_seconds: 1,
  });
  if (out.action !== 'open') throw new Error('expected open output');
  expect(out.status).toBe('pending');
  session.activeUrl = out.url;
  return out.url;
}

/** Wait for the running session to settle, as the waiting tool call does. */
export async function longPoll(dir: string) {
  const out = await handleSettings({
    action: 'open',
    project_root: dir,
    wait_seconds: 20,
  });
  if (out.action !== 'open') throw new Error('expected open output');
  return out;
}

/** Deploy the default selection to the user scope the way a headless caller would. */
export async function deployUserHeadless(): Promise<string> {
  const selection = {
    project_root: session.projectDir,
    scope: 'user',
    level: 'copyedit',
    tastes: PLAN_TASTES,
  } as const;
  const plan = await handleSettings({ action: 'plan', ...selection });
  if (plan.action !== 'plan') throw new Error('expected plan output');
  const sync = await handleSettings({
    action: 'sync',
    ...selection,
    revision: plan.result.revision,
  });
  if (sync.action !== 'sync') throw new Error('expected sync output');
  expect(sync.result.applied).toBe(true);
  return plan.result.composed;
}

/** Path of the user layer configuration file. */
export async function userConfigPath(): Promise<string> {
  const out = await handleSettings({
    action: 'status',
    project_root: session.projectDir,
  });
  if (out.action !== 'status') throw new Error('expected status output');
  const path = out.layers.user.configPath;
  if (path === null) throw new Error('user layer has no config path');
  return path;
}

async function closeActiveServer(): Promise<void> {
  if (!session.activeUrl) return;
  const parsed = new URL(session.activeUrl);
  await fetch(
    `${parsed.origin}/close?token=${parsed.searchParams.get('token')}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: parsed.origin },
      body: '{}',
    },
  ).catch(() => undefined);
  session.activeUrl = null;
}

/** Give each test of the calling file its own directories and a closed server. */
export function useSettingsSession(): void {
  test.beforeEach(() => {
    session.projectDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-e2e-')));
    session.stateDir = realpathSync(
      mkdtempSync(join(tmpdir(), 'blas-e2e-state-')),
    );
    session.codexDir = realpathSync(
      mkdtempSync(join(tmpdir(), 'blas-e2e-codex-')),
    );
    for (const key of HOST_ENV_KEYS) savedEnv.set(key, process.env[key]);
    process.env.CLAUDE_CONFIG_DIR = session.stateDir;
    process.env.CODEX_HOME = session.codexDir;
    delete process.env.OGHAM_HOST;
    delete process.env.PLUGIN_DATA;
    delete process.env.ANTIGRAVITY_CONVERSATION_ID;
  });

  test.afterEach(async () => {
    await closeActiveServer();
    rmSync(session.projectDir, { recursive: true, force: true });
    rmSync(session.stateDir, { recursive: true, force: true });
    rmSync(session.codexDir, { recursive: true, force: true });
    for (const key of HOST_ENV_KEYS) {
      const value = savedEnv.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}
