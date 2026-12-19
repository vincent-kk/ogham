import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
} from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POLICY_FILENAME } from '../../../../../constants/policy.js';
import { composePolicy, loadPolicySource } from '../../../../../core/index.js';
import type { BlasConfig } from '../../../../../types/config.js';
import type { PolicySyncResult } from '../../../../../types/policy.js';
import type {
  SettingsPageState,
  SettingsServerInstance,
  StartSettingsServerOptions,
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
const projectFile = (): string =>
  join(repo, '.claude', 'rules', POLICY_FILENAME);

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

/** Sends raw bytes to the server and resolves with the response status line. */
function rawRequest(request: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = connect(server.port, '127.0.0.1', () =>
      socket.write(request),
    );
    let received = '';
    socket.on('data', (chunk) => {
      received += chunk.toString();
    });
    socket.on('end', () => resolve(received.split('\r\n')[0] ?? ''));
    socket.on('error', reject);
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

function start(
  overrides: Partial<StartSettingsServerOptions> = {},
): Promise<SettingsServerInstance> {
  return startSettingsServer({
    settingsHtml: '<html><body>"__BLAS_STATE__"</body></html>',
    loadState: () => buildSettingsState(repo, source),
    planSave: (payload) => planSave(repo, source, payload),
    persistSave: (payload) => persistSave(repo, source, payload),
    ...overrides,
  });
}

/** Swaps the default server for one with its own lifecycle options. */
async function restart(
  overrides: Partial<StartSettingsServerOptions>,
): Promise<void> {
  await server.close();
  server = await start(overrides);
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
  server = await start();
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

  it.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
    'answers Other scope not retired when the other copy cannot be removed',
    async () => {
      const first = await planned(body());
      await post('/save', body({ revision: first.revision }));
      const rulesDir = join(stateDir, 'rules');
      chmodSync(rulesDir, 0o555);
      try {
        const projectBody = body({ scope: 'project' });
        const policy = await planned(projectBody);
        const settled = server.awaitSettled(0.05);
        const response = await post(
          '/save',
          body({ scope: 'project', revision: policy.revision }),
        );
        const reply = (await response.json()) as { message: string };
        expect(reply.message).toBe('Other scope not retired');
        expect(existsSync(projectFile())).toBe(true);
        expect(existsSync(userFile())).toBe(true);
        await expect(settled).resolves.toEqual({ kind: 'pending' });
      } finally {
        chmodSync(rulesDir, 0o755);
      }
    },
  );

  it('answers 400 to a malformed Host header and keeps serving', async () => {
    const status = await rawRequest(
      `GET /?token=${server.token} HTTP/1.1\r\nHost: [\r\nConnection: close\r\n\r\n`,
    );
    expect(status).toContain(' 400 ');
    const response = await fetch(url('/'));
    expect(response.status).toBe(200);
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

  it('keeps serving a full idle period after a wait ends pending, then closes', async () => {
    const onClose = vi.fn();
    await restart({ idleMs: 600, onClose });
    const waiting = server.awaitSettled(0.6);
    await sleep(100);
    await fetch(url('/'));
    await expect(waiting).resolves.toEqual({ kind: 'pending' });
    await sleep(250);
    expect(onClose).not.toHaveBeenCalled();
    expect((await fetch(url('/'))).status).toBe(200);
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), 5000);
    await expect(server.awaitSettled(1)).resolves.toEqual({ kind: 'closed' });
  });

  it('stays open past the idle period while a wait is pending', async () => {
    const onClose = vi.fn();
    await restart({ idleMs: 50, onClose });
    const waiting = server.awaitSettled(5);
    await sleep(300);
    expect(onClose).not.toHaveBeenCalled();
    await post('/close', {});
    await expect(waiting).resolves.toEqual({ kind: 'closed' });
  });

  it('rejects a POST that carries a foreign Origin', async () => {
    const response = await post('/save', body(), 'http://evil.example');
    expect(response.ok).toBe(false);
    expect(existsSync(userFile())).toBe(false);
  });
});
