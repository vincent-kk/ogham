import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { type Page, expect, test } from '@playwright/test';

import { handleSettings } from '../src/index.js';

// The tool must not spawn a real tab, and the manifest and rule texts come
// from the plugin root the MCP host normally injects.
const PKG_ROOT = process.cwd();
process.env.OGHAM_NO_BROWSER = '1';
process.env.CLAUDE_PLUGIN_ROOT = PKG_ROOT;

const POLICY_FILE = 'blas_writing-policy.md';
const POLICY_LINES = 7;
const PLAN_TASTES = ['full-terms'];

let projectDir: string;
let stateDir: string;
let codexDir: string;
let activeUrl: string | null = null;
const HOST_ENV_KEYS = [
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;
const savedEnv = new Map<string, string | undefined>();

function readRuleText(key: string): string {
  return readFileSync(
    join(PKG_ROOT, 'templates', 'rules', `${key}.md`),
    'utf8',
  ).trim();
}

const userFile = (): string => join(stateDir, 'rules', POLICY_FILE);
const projectFile = (): string =>
  join(projectDir, '.claude', 'rules', POLICY_FILE);

/** Start a session: a 1s call surfaces the URL (pending), leaving the server
 *  running so the test can attach a browser and a real long-poll. */
async function openSession(dir: string): Promise<string> {
  const out = await handleSettings({
    action: 'open',
    project_root: dir,
    wait_seconds: 1,
  });
  if (out.action !== 'open') throw new Error('expected open output');
  expect(out.status).toBe('pending');
  activeUrl = out.url;
  return out.url;
}

async function longPoll(dir: string) {
  const out = await handleSettings({
    action: 'open',
    project_root: dir,
    wait_seconds: 20,
  });
  if (out.action !== 'open') throw new Error('expected open output');
  return out;
}

/** Deploy the default selection to the user scope the way a headless caller would. */
async function deployUserHeadless(): Promise<string> {
  const selection = {
    project_root: projectDir,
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

async function userConfigPath(): Promise<string> {
  const out = await handleSettings({
    action: 'status',
    project_root: projectDir,
  });
  if (out.action !== 'status') throw new Error('expected status output');
  const path = out.layers.user.configPath;
  if (path === null) throw new Error('user layer has no config path');
  return path;
}

async function previewLines(page: Page): Promise<string[]> {
  const text = await page.locator('#preview-file').textContent();
  return (text ?? '').trimEnd().split('\n');
}

async function chooseScope(page: Page, label: 'User' | 'Project') {
  await page.locator('#config_scope .scope-option', { hasText: label }).click();
  await expect(
    page.locator(`#config_scope input[value="${label.toLowerCase()}"]`),
  ).toBeChecked();
}

async function closeActiveServer(): Promise<void> {
  if (!activeUrl) return;
  const parsed = new URL(activeUrl);
  await fetch(
    `${parsed.origin}/close?token=${parsed.searchParams.get('token')}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: parsed.origin },
      body: '{}',
    },
  ).catch(() => undefined);
  activeUrl = null;
}

test.beforeEach(() => {
  projectDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-e2e-')));
  stateDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-e2e-state-')));
  codexDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-e2e-codex-')));
  for (const key of HOST_ENV_KEYS) savedEnv.set(key, process.env[key]);
  process.env.CLAUDE_CONFIG_DIR = stateDir;
  process.env.CODEX_HOME = codexDir;
  delete process.env.OGHAM_HOST;
  delete process.env.PLUGIN_DATA;
  delete process.env.ANTIGRAVITY_CONVERSATION_ID;
});

test.afterEach(async () => {
  await closeActiveServer();
  rmSync(projectDir, { recursive: true, force: true });
  rmSync(stateDir, { recursive: true, force: true });
  rmSync(codexDir, { recursive: true, force: true });
  for (const key of HOST_ENV_KEYS) {
    const value = savedEnv.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('serves the built page with state and rejects a missing token', async ({
  page,
}) => {
  const url = await openSession(projectDir);

  const bare = await page.request.get(new URL(url).origin + '/');
  expect(bare.status()).toBe(401);

  await page.goto(url);
  await expect(page.locator('#project-root')).toHaveText(projectDir);
  await expect(page.locator('#config_scope input[value="user"]')).toBeChecked();
  await expect(page.locator('#levels input[value="copyedit"]')).toBeChecked();
  await expect(page.locator('#tastes .taste')).toHaveCount(6);
  await expect(page.locator('#tastes input:checked')).toHaveCount(0);
  await expect(page.locator('#scope_hint .scope-hint__path')).toContainText(
    join(stateDir, 'rules', POLICY_FILE),
  );
  await expect(page.locator('#preview-file')).toContainText(
    'When writing or revising a document:',
  );
  expect(await previewLines(page)).toHaveLength(POLICY_LINES);
});

test('a level that disables tastes removes them with a reason', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#tastes .taste')).toHaveCount(6);

  await page.locator('#levels .level-option', { hasText: 'Proofread' }).click();

  await expect(page.locator('#tastes input:disabled')).toHaveCount(3);
  await expect(page.locator('#tastes .taste-reason')).toHaveCount(3);
  await expect(page.locator('#taste-full-terms')).toBeDisabled();
  await expect(
    page
      .locator('#tastes .taste', { has: page.locator('#taste-full-terms') })
      .locator('.taste-reason'),
  ).toHaveText('Not available at Proofread: needs Copyedit or higher.');
  await expect(page.locator('#taste-operation-contract')).toBeEnabled();
  await expect(page.locator('#taste-stated-premises')).toBeEnabled();
  await expect(page.locator('#taste-outside-reader')).toBeEnabled();
});

test('checking a taste adds its line to the preview', async ({ page }) => {
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');

  await page.locator('#taste-full-terms').check();

  await expect(page.locator('#preview-file')).toContainText(
    readRuleText('full-terms'),
  );
  expect(await previewLines(page)).toHaveLength(POLICY_LINES + 1);
  await expect(
    page
      .locator('#preview-diff .diff-row[data-action="add"]')
      .filter({ hasText: readRuleText('full-terms') }),
  ).toHaveCount(1);
});

test('save on the user scope writes the rule file and the user config', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  const waiting = longPoll(projectDir);

  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Saved');

  const out = await waiting;
  expect(out.status).toBe('saved');
  expect(existsSync(userFile())).toBe(true);
  expect(existsSync(await userConfigPath())).toBe(true);
});

test('switching scope names the removal and saves as a move', async ({
  page,
}) => {
  await deployUserHeadless();
  const url = await openSession(projectDir);
  const waiting = longPoll(projectDir);
  await page.goto(url);
  await expect(page.locator('#config_scope input[value="user"]')).toBeChecked();

  await chooseScope(page, 'Project');

  await expect(page.locator('#preview-move')).toContainText(userFile());
  await expect(page.locator('#preview-move')).toContainText('removes it');
  await expect(page.locator('#save')).toHaveText('Save & move');

  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Saved');
  await expect(waiting).resolves.toMatchObject({ status: 'saved' });
  expect(existsSync(projectFile())).toBe(true);
  expect(existsSync(userFile())).toBe(false);
});

test('a hand-edited deployed file is overwritten on save', async ({ page }) => {
  const composed = await deployUserHeadless();
  writeFileSync(userFile(), '# Hand edit\n', 'utf8');

  const url = await openSession(projectDir);
  const waiting = longPoll(projectDir);
  await page.goto(url);
  await expect(
    page.locator('#preview-diff .diff-row[data-action="remove"]'),
  ).toContainText('# Hand edit');

  await page.locator('#save').click();
  await expect(waiting).resolves.toMatchObject({ status: 'saved' });
  expect(readFileSync(userFile(), 'utf8')).toBe(composed);
});

test('a stale save replans without writing or settling the session', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');

  mkdirSync(join(stateDir, 'rules'), { recursive: true });
  writeFileSync(userFile(), '# Newer edit\n', 'utf8');

  const staleWait = handleSettings({
    action: 'open',
    project_root: projectDir,
    wait_seconds: 1,
  });
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('preview changed', {
    ignoreCase: true,
  });
  await expect(staleWait).resolves.toMatchObject({ status: 'pending' });
  expect(readFileSync(userFile(), 'utf8')).toBe('# Newer edit\n');
  expect(existsSync(await userConfigPath())).toBe(false);
  await expect(
    page.locator('#preview-diff .diff-row[data-action="remove"]'),
  ).toContainText('# Newer edit');
  await expect(page.locator('#save')).toBeEnabled();

  const finalWait = longPoll(projectDir);
  await page.locator('#save').click();
  await expect(finalWait).resolves.toMatchObject({ status: 'saved' });
  expect(readFileSync(userFile(), 'utf8')).not.toBe('# Newer edit\n');
});

test('a save that cannot be written names the file and the reason', async ({
  page,
}) => {
  test.skip(
    process.getuid?.() === 0 || process.platform === 'win32',
    'needs a directory the current user cannot write',
  );
  const rulesDir = join(stateDir, 'rules');
  mkdirSync(rulesDir, { recursive: true });
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');

  chmodSync(rulesDir, 0o555);
  try {
    await page.locator('#save').click();
    const status = page.locator('#status');
    await expect(status).toContainText('Nothing was saved');
    await expect(status).toContainText(userFile());
    await expect(status).toContainText('EACCES');
    await expect(status).not.toContainText('preview changed', {
      ignoreCase: true,
    });
    expect(existsSync(await userConfigPath())).toBe(false);
  } finally {
    chmodSync(rulesDir, 0o755);
  }
});

test('a landed save names the copy that could not be removed', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');
  await page.route('**/save?*', (route) =>
    route.fulfill({
      json: {
        success: true,
        policy: {
          landed: true,
          applied: false,
          outcomes: [],
          target: '/chosen/policy.md',
          otherScope: {
            scope: 'project',
            target: '/other/policy.md',
            removed: false,
          },
        },
      },
    }),
  );

  await page.locator('#save').click();

  await expect(page.locator('#status')).toHaveText(
    'Saved to /chosen/policy.md, but the copy at /other/policy.md could not be removed. Remove it, then save again.',
  );
  await expect(page.locator('#save')).toBeEnabled();
});

test('a damaged configuration file is named before anything is saved', async ({
  page,
}) => {
  const configPath = join(projectDir, '.blas', 'config.json');
  mkdirSync(join(projectDir, '.blas'));
  writeFileSync(configPath, '{not json', 'utf8');

  const url = await openSession(projectDir);
  await page.goto(url);

  await expect(page.locator('#warnings')).toContainText(configPath);
  expect(readFileSync(configPath, 'utf8')).toBe('{not json');
});

test('a host without a rule channel says so and saves nothing', async ({
  page,
}) => {
  process.env.OGHAM_HOST = 'other';
  const url = await openSession(projectDir);
  await page.goto(url);

  await expect(page.locator('#warnings')).toBeHidden();
  await expect(page.locator('#scope_hint .scope-hint__path')).toHaveText(
    'unsupported host rule channel',
  );
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Nothing was saved');
  await expect(page.locator('#status')).toContainText('unsupported');
});

test('the saved choices come back when the scope is toggled away and back', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');

  await chooseScope(page, 'Project');
  await page.locator('#taste-full-terms').check();
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Saved');

  await chooseScope(page, 'User');
  await chooseScope(page, 'Project');

  await expect(page.locator('#taste-full-terms')).toBeChecked();
});

test('close without saving resolves closed and writes no config', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  const waiting = longPoll(projectDir);

  await page.goto(url);
  await page.locator('#close').click();

  const out = await waiting;
  expect(out.status).toBe('closed');
  expect(existsSync(await userConfigPath())).toBe(false);
  expect(existsSync(userFile())).toBe(false);
  activeUrl = null;
});

test('a pending call reuses the running session and keeps the same URL', async ({
  page,
}) => {
  const url = await openSession(projectDir);
  const again = await handleSettings({
    action: 'open',
    project_root: projectDir,
    wait_seconds: 1,
  });
  if (again.action !== 'open') throw new Error('expected open output');
  expect(again.status).toBe('pending');
  expect(again.url).toBe(url);

  await page.goto(url);
  await expect(page.locator('#project-root')).toHaveText(projectDir);
});
