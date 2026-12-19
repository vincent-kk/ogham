// filid:contract AC-open-session
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { openBrowser } from '@ogham/cross-platform';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { openSettingsPage } from '../handlers/openSettingsPage.js';
import type {
  SettingsServerInstance,
  StartSettingsServerOptions,
} from '../types/settingsContract.js';
import type { SaveBody, SettleEvent } from '../types/settingsTypes.js';

vi.mock('@ogham/cross-platform', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@ogham/cross-platform')>()),
  openBrowser: vi.fn(),
}));

const packageRoot = fileURLToPath(new URL('../../../../../', import.meta.url));
const ORIGIN = 'http://127.0.0.1:4321/';
const BODY: SaveBody = {
  scope: 'user',
  config: { level: 'copyedit', tastes: [] },
};
const SAVED: SettleEvent = {
  kind: 'saved',
  summary: {
    scope: 'user',
    config: { level: 'copyedit', tastes: [] },
    configWritten: true,
    policy: {
      landed: true,
      applied: true,
      outcomes: [],
      composed: '',
      deployed: null,
      target: null,
    },
  },
};

let workspace = '';
let pluginDir = '';
let events: SettleEvent[] = [];
let waits: number[] = [];
let instances: SettingsServerInstance[] = [];
let lastOptions: StartSettingsServerOptions | null = null;

/** Stands in for the web server: settles each wait with the next queued event. */
const startServer = vi.fn((options: StartSettingsServerOptions) => {
  lastOptions = options;
  const instance: SettingsServerInstance = {
    url: `${ORIGIN}?token=secret`,
    token: 'secret',
    port: 4321,
    awaitSettled: (seconds) => {
      waits.push(seconds);
      return Promise.resolve(events.shift() ?? { kind: 'pending' });
    },
    close: vi.fn(async () => {
      await options.onClose?.();
    }),
  };
  instances.push(instance);
  return Promise.resolve(instance);
});

async function open(project: string, waitSeconds?: number) {
  const output = await openSettingsPage(
    {
      action: 'open',
      project_root: project,
      ...(waitSeconds === undefined ? {} : { wait_seconds: waitSeconds }),
    },
    startServer,
  );
  if (output.action !== 'open') throw new Error('expected open output');
  return output;
}

beforeEach(() => {
  workspace = realpathSync(mkdtempSync(join(tmpdir(), 'blas-open-')));
  pluginDir = join(workspace, 'plugin');
  cpSync(join(packageRoot, 'templates'), join(pluginDir, 'templates'), {
    recursive: true,
  });
  mkdirSync(join(pluginDir, 'public'));
  writeFileSync(join(pluginDir, 'public', 'settings.html'), '<html></html>');
  for (const name of ['first', 'second', 'state'])
    mkdirSync(join(workspace, name));
  vi.stubEnv('CLAUDE_PLUGIN_ROOT', pluginDir);
  vi.stubEnv('CLAUDE_CONFIG_DIR', join(workspace, 'state'));
  vi.stubEnv('CODEX_HOME', join(workspace, 'codex'));
  for (const key of [
    'OGHAM_HOST',
    'PLUGIN_DATA',
    'ANTIGRAVITY_CONVERSATION_ID',
  ])
    vi.stubEnv(key, undefined);
  events = [];
  waits = [];
  instances = [];
  lastOptions = null;
  vi.clearAllMocks();
});

afterEach(async () => {
  for (const instance of instances) await instance.close();
  vi.unstubAllEnvs();
  rmSync(workspace, { recursive: true, force: true });
});

describe('open session', () => {
  it.each([
    { given: undefined, used: 300 },
    { given: 0, used: 1 },
    { given: 9999, used: 600 },
  ])('waits $used seconds when asked for $given', async ({ given, used }) => {
    await open(join(workspace, 'first'), given);
    expect(waits).toEqual([used]);
  });

  it.each([
    { event: SAVED, status: 'saved' },
    { event: { kind: 'closed' } as const, status: 'closed' },
  ])('returns no token once the session is $status', async (terminal) => {
    events = [terminal.event];
    const output = await open(join(workspace, 'first'));
    expect(output.status).toBe(terminal.status);
    expect(output.url).toBe(ORIGIN);
  });

  it('resumes a pending session at the same address without a second page', async () => {
    const first = await open(join(workspace, 'first'));
    const again = await open(join(workspace, 'first'));
    expect(first.status).toBe('pending');
    expect(first.url).toContain('token=secret');
    expect(again.url).toBe(first.url);
    expect(startServer).toHaveBeenCalledTimes(1);
    expect(openBrowser).toHaveBeenCalledTimes(1);
  });

  it.each([
    { when: 'while a call waits', settled: [SAVED] },
    { when: 'after the call returned pending', settled: [] },
  ])('shows the page again after a save made $when', async ({ settled }) => {
    const project = join(workspace, 'first');
    events = [...settled];
    await open(project);
    const revision = lastOptions?.planSave(BODY).revision;
    const summary = lastOptions?.persistSave({ ...BODY, revision });
    expect(summary?.policy.outcomes).toMatchObject([{ action: 'copy' }]);
    await open(project);
    expect(openBrowser).toHaveBeenCalledTimes(2);
    await open(project);
    expect(openBrowser).toHaveBeenCalledTimes(2);
  });

  it('replaces the server when another project opens', async () => {
    await open(join(workspace, 'first'));
    await open(join(workspace, 'second'));
    expect(startServer).toHaveBeenCalledTimes(2);
    expect(instances[0]?.close).toHaveBeenCalledTimes(1);
  });

  it('reads the rule lines again for every preview', async () => {
    await open(join(workspace, 'first'));
    const before = lastOptions?.planSave(BODY).composed;
    writeFileSync(
      join(pluginDir, 'templates', 'rules', 'concision.md'),
      'Cut every idle word.\n',
    );
    expect(before).not.toContain('Cut every idle word.');
    expect(lastOptions?.planSave(BODY).composed).toContain(
      'Cut every idle word.',
    );
  });
});
