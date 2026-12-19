import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { POLICY_FILENAME } from '../../../../../constants/policy.js';
import { composePolicy, loadPolicySource } from '../../../../../core/index.js';
import type { BlasConfig } from '../../../../../types/config.js';
import type { PolicySyncResult } from '../../../../../types/policy.js';
import type {
  SettingsPageState,
  SettingsServerInstance,
} from '../../types/settingsContract.js';
import type { SaveBody } from '../../types/settingsTypes.js';
import { buildSettingsState } from '../../utils/buildSettingsState.js';
import { persistSave } from '../../utils/persistSave.js';
import { planSave } from '../../utils/planSave.js';
import { startSettingsServer } from '../webServer.js';

const packageRoot = fileURLToPath(
  new URL('../../../../../../', import.meta.url),
);
const source = loadPolicySource(packageRoot);
const ENV_KEYS = [
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;
const CONFIG: BlasConfig = { level: 'copyedit', tastes: ['full-terms'] };

let repo = '';
let stateDir = '';
let codexHome = '';
let server: SettingsServerInstance;
const saved = new Map<string, string | undefined>();

function body(overrides: Partial<SaveBody> = {}): SaveBody {
  return {
    scope: 'user',
    config: { ...CONFIG, tastes: [...CONFIG.tastes] },
    ...overrides,
  };
}

const userFile = (): string => join(stateDir, 'rules', POLICY_FILENAME);

function userConfigFile(): string {
  const path = buildSettingsState(repo, source).layers.user.configPath;
  if (path === null) throw new Error('user layer has no config path');
  return path;
}

function url(path: string, token = server.token): string {
  return `http://127.0.0.1:${server.port}${path}?token=${token}`;
}

function post(
  path: string,
  payload: unknown,
  origin?: string,
): Promise<Response> {
  return fetch(url(path), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin ?? `http://127.0.0.1:${server.port}`,
    },
    body: JSON.stringify(payload),
  });
}

async function planned(payload: SaveBody): Promise<PolicySyncResult> {
  const reply = (await (await post('/plan', payload)).json()) as {
    policy: PolicySyncResult;
  };
  return reply.policy;
}

/** Reads back the state the server wrote into the page's placeholder slot. */
function injectedState(html: string): SettingsPageState {
  const slot = /<body>([\s\S]*)<\/body>/.exec(html);
  if (slot === null) throw new Error(`no state slot in served page: ${html}`);
  return JSON.parse(slot[1] ?? '') as SettingsPageState;
}

beforeEach(async () => {
  for (const key of ENV_KEYS) saved.set(key, process.env[key]);
  repo = realpathSync(mkdtempSync(join(tmpdir(), 'blas-web-repo-')));
  mkdirSync(join(repo, '.git'));
  stateDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-web-state-')));
  codexHome = realpathSync(mkdtempSync(join(tmpdir(), 'blas-web-codex-')));
  process.env.CLAUDE_CONFIG_DIR = stateDir;
  process.env.CODEX_HOME = codexHome;
  delete process.env.OGHAM_HOST;
  delete process.env.PLUGIN_DATA;
  delete process.env.ANTIGRAVITY_CONVERSATION_ID;
  server = await startSettingsServer({
    settingsHtml: '<html><body>"__BLAS_STATE__"</body></html>',
    loadState: () => buildSettingsState(repo, source),
    planSave: (payload) => planSave(repo, source, payload),
    persistSave: (payload) => persistSave(repo, source, payload),
  });
});

afterEach(async () => {
  await server.close();
  for (const key of ENV_KEYS) {
    const value = saved.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  for (const dir of [repo, stateDir, codexHome])
    rmSync(dir, { recursive: true, force: true });
});

describe('settings web server', () => {
  it('answers 401 to a request without the one-time token', async () => {
    const response = await fetch(`http://127.0.0.1:${server.port}/`);
    expect(response.status).toBe(401);
  });

  it('injects page state in place of the placeholder', async () => {
    const html = await (await fetch(url('/'))).text();
    expect(html).not.toContain('__BLAS_STATE__');
    expect(injectedState(html).projectRoot).toBe(repo);
  });

  it('previews the composed policy and a revision without writing', async () => {
    const policy = await planned(body());
    expect(policy.composed).toBe(composePolicy(source, CONFIG));
    expect(policy.revision).toEqual(expect.any(String));
    expect(existsSync(userFile())).toBe(false);
    expect(existsSync(userConfigFile())).toBe(false);
  });

  it('saves the previewed revision, writes both files and settles saved', async () => {
    const policy = await planned(body());
    const settled = server.awaitSettled(5);
    const response = await post('/save', body({ revision: policy.revision }));
    const reply = (await response.json()) as { message: string };
    expect(reply.message).toBe('Saved');
    expect(existsSync(userFile())).toBe(true);
    expect(existsSync(userConfigFile())).toBe(true);
    await expect(settled).resolves.toMatchObject({ kind: 'saved' });
  });

  it('answers Preview changed to a stale revision and keeps the waiter pending', async () => {
    const settled = server.awaitSettled(0.05);
    const response = await post('/save', body({ revision: 'stale' }));
    const reply = (await response.json()) as { message: string };
    expect(reply.message).toBe('Preview changed');
    expect(existsSync(userFile())).toBe(false);
    expect(existsSync(userConfigFile())).toBe(false);
    await expect(settled).resolves.toEqual({ kind: 'pending' });
  });

  it('writes nothing when a save carries no revision', async () => {
    const response = await post('/save', body());
    const reply = (await response.json()) as { message: string };
    expect(reply.message).toBe('Preview changed');
    expect(existsSync(userFile())).toBe(false);
    expect(existsSync(userConfigFile())).toBe(false);
  });

  it('rejects a taste the chosen level does not offer', async () => {
    const response = await post(
      '/plan',
      body({ config: { level: 'proofread', tastes: ['full-terms'] } }),
    );
    const reply = (await response.json()) as { message: string };
    expect(response.ok).toBe(false);
    expect(reply.message).toContain('not available');
  });

  it('answers 400 with errors to a body that names an unknown level', async () => {
    const response = await post('/save', {
      scope: 'user',
      config: { level: 'loud', tastes: [] },
    });
    const reply = (await response.json()) as { errors: string[] };
    expect(response.status).toBe(400);
    expect(reply.errors.length).toBeGreaterThan(0);
  });

  it('settles waiters as closed when the page closes', async () => {
    const settled = server.awaitSettled(5);
    await post('/close', {});
    await expect(settled).resolves.toEqual({ kind: 'closed' });
  });

  it('reports pending when nothing settles within the wait', async () => {
    await expect(server.awaitSettled(0.02)).resolves.toEqual({
      kind: 'pending',
    });
  });

  it('rejects a POST that carries a foreign Origin', async () => {
    const response = await post('/save', body(), 'http://evil.example');
    expect(response.ok).toBe(false);
    expect(existsSync(userFile())).toBe(false);
  });
});
