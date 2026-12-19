// filid:contract AC-settings-failure
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

import {
  openSession,
  session,
  useSettingsSession,
  userConfigPath,
  userFile,
} from './settingsSession.js';

useSettingsSession();

test('a save that cannot be written names the file and the reason', async ({
  page,
}) => {
  test.skip(
    process.getuid?.() === 0 || process.platform === 'win32',
    'needs a directory the current user cannot write',
  );
  const rulesDir = join(session.stateDir, 'rules');
  mkdirSync(rulesDir, { recursive: true });
  const url = await openSession(session.projectDir);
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
  const url = await openSession(session.projectDir);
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
  const configPath = join(session.projectDir, '.blas', 'config.json');
  mkdirSync(join(session.projectDir, '.blas'));
  writeFileSync(configPath, '{not json', 'utf8');

  const url = await openSession(session.projectDir);
  await page.goto(url);

  await expect(page.locator('#warnings')).toContainText(configPath);
  expect(readFileSync(configPath, 'utf8')).toBe('{not json');
});

test('a host without a rule channel says so and saves nothing', async ({
  page,
}) => {
  process.env.OGHAM_HOST = 'other';
  const url = await openSession(session.projectDir);
  await page.goto(url);

  await expect(page.locator('#warnings')).toBeHidden();
  await expect(page.locator('#scope_hint .scope-hint__path')).toHaveText(
    'unsupported host rule channel',
  );
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Nothing was saved');
  await expect(page.locator('#status')).toContainText('unsupported');
});
