// filid:contract AC-settings-flow
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { type Page, expect, test } from '@playwright/test';

import { handleSettings } from '../src/index.js';

import {
  POLICY_FILE,
  deployUserHeadless,
  longPoll,
  openSession,
  projectFile,
  readRuleText,
  session,
  useSettingsSession,
  userConfigPath,
  userFile,
} from './settingsSession.js';

useSettingsSession();

const POLICY_LINES = 12;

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

test('serves the built page with state and rejects a missing token', async ({
  page,
}) => {
  const url = await openSession(session.projectDir);

  const bare = await page.request.get(new URL(url).origin + '/');
  expect(bare.status()).toBe(401);

  await page.goto(url);
  await expect(page.locator('#project-root')).toHaveText(session.projectDir);
  await expect(page.locator('#config_scope input[value="user"]')).toBeChecked();
  await expect(page.locator('#levels input[value="copyedit"]')).toBeChecked();
  await expect(page.locator('#tastes .taste')).toHaveCount(6);
  await expect(page.locator('#tastes input:checked')).toHaveCount(0);
  await expect(page.locator('#scope_hint .scope-hint__path')).toContainText(
    join(session.stateDir, 'rules', POLICY_FILE),
  );
  await expect(page.locator('#preview-file')).toContainText(
    '## When writing or revising a document:',
  );
  expect(await previewLines(page)).toHaveLength(POLICY_LINES);
});

test('a level that disables tastes removes them with a reason', async ({
  page,
}) => {
  const url = await openSession(session.projectDir);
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
  const url = await openSession(session.projectDir);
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
  const url = await openSession(session.projectDir);
  const waiting = longPoll(session.projectDir);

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
  const url = await openSession(session.projectDir);
  const waiting = longPoll(session.projectDir);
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

  const url = await openSession(session.projectDir);
  const waiting = longPoll(session.projectDir);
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
  const url = await openSession(session.projectDir);
  await page.goto(url);
  await expect(page.locator('#preview-file')).toContainText('Grice');

  mkdirSync(join(session.stateDir, 'rules'), { recursive: true });
  writeFileSync(userFile(), '# Newer edit\n', 'utf8');

  const staleWait = handleSettings({
    action: 'open',
    project_root: session.projectDir,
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

  const finalWait = longPoll(session.projectDir);
  await page.locator('#save').click();
  await expect(finalWait).resolves.toMatchObject({ status: 'saved' });
  expect(readFileSync(userFile(), 'utf8')).not.toBe('# Newer edit\n');
});

test('the saved choices come back when the scope is toggled away and back', async ({
  page,
}) => {
  const url = await openSession(session.projectDir);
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
  const url = await openSession(session.projectDir);
  const waiting = longPoll(session.projectDir);

  await page.goto(url);
  await page.locator('#close').click();

  const out = await waiting;
  expect(out.status).toBe('closed');
  expect(existsSync(await userConfigPath())).toBe(false);
  expect(existsSync(userFile())).toBe(false);
  session.activeUrl = null;
});

test('a pending call reuses the running session and keeps the same URL', async ({
  page,
}) => {
  const url = await openSession(session.projectDir);
  const again = await handleSettings({
    action: 'open',
    project_root: session.projectDir,
    wait_seconds: 1,
  });
  if (again.action !== 'open') throw new Error('expected open output');
  expect(again.status).toBe('pending');
  expect(again.url).toBe(url);

  await page.goto(url);
  await expect(page.locator('#project-root')).toHaveText(session.projectDir);
});
