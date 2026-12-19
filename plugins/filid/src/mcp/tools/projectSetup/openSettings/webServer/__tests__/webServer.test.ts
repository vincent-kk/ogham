import { request } from 'node:http';

import { afterEach, describe, expect, it, vi } from 'vitest';

import type {
  SaveBody,
  SaveSummary,
  SettingsPageState,
} from '../../types/settingsTypes.js';
import {
  type SettingsServerInstance,
  startSettingsServer,
} from '../webServer.js';

const EMPTY_SYNC = {
  copied: [],
  removed: [],
  unchanged: [],
  updated: [],
  drift: [],
  skipped: [],
};

const STATE: SettingsPageState = {
  projectRoot: '/tmp/project',
  initialScope: 'project',
  configExists: true,
  configByScope: {
    user: {
      version: '3.0',
      adapters: { mode: 'auto', enabled: [] },
      rules: {},
    },
    project: {
      version: '3.0',
      adapters: { mode: 'auto', enabled: [] },
      rules: {},
    },
  },
  ruleDefaults: {},
  configDiagnostics: [],
  scope: {
    paths: {
      user: '/tmp/user/config.json',
      project: '/tmp/project/.filid/config.json',
    },
    layers: { user: null, project: null },
    effective: {},
    overridden: [],
    warnings: [],
  },
  structureAdapterId: 'test-adapter',
  ruleDocs: {
    layers: {
      user: { entries: [], autoDeployed: [], displayTarget: '/tmp/user/rules' },
      project: {
        entries: [],
        autoDeployed: [],
        displayTarget: '/tmp/project/.claude/rules',
      },
    },
    pluginRootResolved: true,
  },
};

// An opaque save payload for transport round-trip checks — `persistSave` is
// mocked, so the selection key is never deployed. Use the always-present
// required rule id rather than a phantom optional one.
const VALID_BODY: SaveBody = {
  scope: 'project',
  config: {
    version: '3.0',
    adapters: { mode: 'auto', enabled: [] },
    rules: {},
  },
  ruleDocs: { selections: { 'filid_fractal-boundaries': true }, resync: [] },
};

let handle: SettingsServerInstance | null = null;
let savedBody: SaveBody | null = null;

afterEach(async () => {
  if (handle) {
    await handle.close();
    handle = null;
  }
  savedBody = null;
});

interface StartOverrides {
  idleMs?: number;
  loadState?: () => SettingsPageState;
  persistSave?: (body: SaveBody) => SaveSummary;
  onClose?: () => void;
}

async function start(
  overrides: StartOverrides = {},
): Promise<SettingsServerInstance> {
  handle = await startSettingsServer({
    settingsHtml: "<html><script>window.s='__FILID_STATE__';</script></html>",
    idleMs: overrides.idleMs,
    loadState: overrides.loadState ?? (() => STATE),
    persistSave:
      overrides.persistSave ??
      ((body) => {
        savedBody = body;
        return { configWritten: true, ruleDocs: EMPTY_SYNC };
      }),
    onClose: overrides.onClose,
  });
  return handle;
}

function urlFor(
  h: SettingsServerInstance,
  path: string,
  tokenOverride?: string,
): string {
  const t = tokenOverride ?? h.token;
  return `http://127.0.0.1:${h.port}${path}?token=${encodeURIComponent(t)}`;
}

function postSave(h: SettingsServerInstance, body: unknown): Promise<Response> {
  return fetch(urlFor(h, '/save'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('filid settings web server', () => {
  it('does not register a waiter for an already-aborted signal', async () => {
    const h = await start();
    const controller = new AbortController();
    controller.abort();
    const listener = vi.spyOn(controller.signal, 'addEventListener');
    const waiting = h.awaitSettled(600, controller.signal);
    await h.close();
    await expect(waiting).resolves.toEqual({ kind: 'pending' });
    expect(listener).not.toHaveBeenCalled();
  });

  it.each([
    { headers: { Host: 'evil.example' }, error: 'Invalid host' },
    { headers: { Origin: 'https://evil.example' }, error: 'Invalid origin' },
  ])('rejects $error at the HTTP boundary', async ({ headers, error }) => {
    const h = await start();
    const response = await new Promise<{
      status: number | undefined;
      body: string;
    }>((resolve, reject) => {
      const req = request(
        urlFor(h, '/save'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...headers },
        },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => {
            body += chunk;
          });
          res.on('end', () => resolve({ status: res.statusCode, body }));
        },
      );
      req.on('error', reject);
      req.end(JSON.stringify(VALID_BODY));
    });
    expect(response.status).toBe(403);
    expect(response.body).toContain(error);
    expect(savedBody).toBeNull();
  });

  it('rejects requests with a wrong or missing token (401)', async () => {
    const h = await start();
    const wrong = await fetch(urlFor(h, '/', 'bad-token'));
    expect(wrong.status).toBe(401);
    const missing = await fetch(`http://127.0.0.1:${h.port}/`);
    expect(missing.status).toBe(401);
  });

  it('inlines the page state into the HTML slot on GET /', async () => {
    const h = await start();
    const res = await fetch(urlFor(h, '/'));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('"projectRoot"');
    expect(html).not.toContain('__FILID_STATE__');
  });

  it('escapes </script> inside inlined state fields', async () => {
    const malicious: SettingsPageState = {
      ...STATE,
      configByScope: {
        ...STATE.configByScope,
        project: {
          version: '3.0',
          adapters: { mode: 'auto', enabled: [] },
          rules: {},
          language: '</script><script>alert(1)</script>',
        },
      },
    };
    const h = await start({ loadState: () => malicious });
    const html = await (await fetch(urlFor(h, '/'))).text();
    expect(html).not.toContain('</script><script>');
    expect(html).toContain('\\u003c/script\\u003e');
  });

  it('rejects POST without application/json Content-Type (415)', async () => {
    const h = await start();
    const res = await fetch(urlFor(h, '/save'), {
      method: 'POST',
      body: 'foo',
    });
    expect(res.status).toBe(415);
  });

  it('POST /save persists a valid body and reports the sync result', async () => {
    const h = await start();
    const res = await postSave(h, VALID_BODY);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean; ruleDocs: unknown };
    expect(body.success).toBe(true);
    expect(body.ruleDocs).toEqual(EMPTY_SYNC);
    expect(savedBody).toEqual(VALID_BODY);
  });

  it('POST /save returns 400 with errors[] on an invalid body', async () => {
    const h = await start();
    const res = await postSave(h, { config: { rules: {} }, ruleDocs: {} });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { success: boolean; errors: unknown };
    expect(body.success).toBe(false);
    expect(Array.isArray(body.errors)).toBe(true);
    expect(savedBody).toBeNull();
  });

  it('POST /save returns 500 when persistence throws', async () => {
    const h = await start({
      persistSave: () => {
        throw new Error('disk full');
      },
    });
    const res = await postSave(h, VALID_BODY);
    expect(res.status).toBe(500);
  });

  it('settles a pending awaitSettled with saved on successful save', async () => {
    const h = await start();
    const settled = h.awaitSettled(5);
    await postSave(h, VALID_BODY);
    await expect(settled).resolves.toEqual({
      kind: 'saved',
      summary: { configWritten: true, ruleDocs: EMPTY_SYNC },
    });
  });

  it('settles a pending awaitSettled with closed on POST /close', async () => {
    const h = await start();
    const settled = h.awaitSettled(5);
    const res = await fetch(urlFor(h, '/close'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(res.status).toBe(200);
    await expect(settled).resolves.toEqual({ kind: 'closed' });
    handle = null;
  });

  it('resolves awaitSettled as pending on timeout and on abort', async () => {
    const h = await start();
    await expect(h.awaitSettled(0.05)).resolves.toEqual({ kind: 'pending' });

    const controller = new AbortController();
    const aborted = h.awaitSettled(5, controller.signal);
    controller.abort();
    await expect(aborted).resolves.toEqual({ kind: 'pending' });
  });

  it('auto-closes after idleMs of inactivity but defers while a waiter is active', async () => {
    const h = await start({ idleMs: 80 });
    const settled = h.awaitSettled(0.4);
    await new Promise((r) => setTimeout(r, 200));
    // Would have idle-closed at 80ms without the active-waiter deferral.
    const res = await fetch(urlFor(h, '/'));
    expect(res.status).toBe(200);
    await settled;
    await new Promise((r) => setTimeout(r, 250));
    await expect(fetch(urlFor(h, '/'))).rejects.toThrow();
    handle = null;
  });

  it('keeps serving a full idle period after a wait ends pending', async () => {
    const h = await start({ idleMs: 600 });
    const settled = h.awaitSettled(0.6);
    await new Promise((r) => setTimeout(r, 100));
    await fetch(urlFor(h, '/'));
    await expect(settled).resolves.toEqual({ kind: 'pending' });
    await new Promise((r) => setTimeout(r, 250));
    expect((await fetch(urlFor(h, '/'))).status).toBe(200);
  });

  it('close is idempotent and fires onClose once', async () => {
    let closedCount = 0;
    let didClose!: () => void;
    const closed = new Promise<void>((resolve) => {
      didClose = resolve;
    });
    const h = await start({
      idleMs: 60,
      onClose: () => {
        closedCount += 1;
        didClose();
      },
    });
    await closed;
    expect(closedCount).toBe(1);
    await h.close();
    expect(closedCount).toBe(1);
    handle = null;
  });
});
