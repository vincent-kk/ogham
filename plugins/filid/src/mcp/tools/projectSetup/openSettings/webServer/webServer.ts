import { type Server, createServer } from 'node:http';

import { generateToken } from '@ogham/http-kit';

import type {
  SaveBody,
  SaveSummary,
  SettingsPageState,
  SettleEvent,
} from '../types/settingsTypes.js';

import { createRouteHandler } from './routing/routes.js';

/** Default inactivity timeout for the loopback settings server. */
export const SETTINGS_SERVER_IDLE_MS = 5 * 60 * 1000;

/** Dependencies and lifecycle callbacks used to start a settings server. */
export interface StartSettingsServerOptions {
  settingsHtml: string;
  loadState: () => SettingsPageState;
  persistSave: (body: SaveBody) => SaveSummary;
  idleMs?: number;
  onClose?: () => void | Promise<void>;
}

/** Running loopback settings-server handle returned to the tool child. */
export interface SettingsServerInstance {
  url: string;
  token: string;
  port: number;
  /** Wait until the user saves or the server closes; `pending` on timeout/abort. */
  awaitSettled: (
    waitSeconds: number,
    signal?: AbortSignal,
  ) => Promise<SettleEvent>;
  close: () => Promise<void>;
}

/**
 * Starts a token-protected loopback server for one settings session.
 *
 * @param options - Page source, state callbacks, persistence, and lifecycle limits.
 * @returns A running server handle with bounded-settle and close operations.
 */
export async function startSettingsServer(
  options: StartSettingsServerOptions,
): Promise<SettingsServerInstance> {
  let server: Server | null = null;
  let shutdownTimer: ReturnType<typeof setTimeout> | null = null;
  let closed = false;
  let serverStarted = false;
  let settleResolvers: Array<(event: SettleEvent) => void> = [];

  const idleMs = options.idleMs ?? SETTINGS_SERVER_IDLE_MS;
  const token = generateToken();

  function settle(event: SettleEvent): void {
    const resolvers = settleResolvers;
    settleResolvers = [];
    for (const resolve of resolvers) resolve(event);
  }

  function awaitSettled(
    waitSeconds: number,
    signal?: AbortSignal,
  ): Promise<SettleEvent> {
    if (closed) return Promise.resolve({ kind: 'closed' });
    if (signal?.aborted) return Promise.resolve({ kind: 'pending' });
    return new Promise((resolve) => {
      let done = false;
      const finish = (event: SettleEvent): void => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
        settleResolvers = settleResolvers.filter((r) => r !== entry);
        // `pending` promises a session the caller can resume, so the idle
        // countdown starts over instead of ending moments after the wait.
        if (event.kind === 'pending') resetTimer();
        resolve(event);
      };
      const entry = (event: SettleEvent): void => finish(event);
      const onAbort = (): void => finish({ kind: 'pending' });
      const timer = setTimeout(
        () => finish({ kind: 'pending' }),
        waitSeconds * 1000,
      );
      settleResolvers.push(entry);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  async function closeServer(): Promise<void> {
    if (closed) return;
    closed = true;
    settle({ kind: 'closed' });
    if (shutdownTimer) {
      clearTimeout(shutdownTimer);
      shutdownTimer = null;
    }
    if (server) {
      const s = server;
      server = null;
      await new Promise<void>((resolve) => {
        if (typeof s.closeAllConnections === 'function')
          s.closeAllConnections();
        s.close(() => resolve());
      });
    }
    if (options.onClose)
      try {
        await options.onClose();
      } catch {
        // best-effort cleanup hook
      }
  }

  function resetTimer(): void {
    if (closed) return;
    if (shutdownTimer) clearTimeout(shutdownTimer);
    shutdownTimer = setTimeout(() => {
      // An active waiter means the tool is still long-polling for the user's
      // save — extend instead of closing the form under them.
      if (settleResolvers.length > 0) {
        resetTimer();
        return;
      }
      void closeServer();
    }, idleMs);
  }

  const handler = createRouteHandler({
    token,
    settingsHtml: options.settingsHtml,
    loadState: options.loadState,
    persistSave: options.persistSave,
    settleSaved: (summary) => settle({ kind: 'saved', summary }),
    closeServer,
    resetTimer,
  });

  server = createServer(handler);

  const { url, port } = await new Promise<{ url: string; port: number }>(
    (resolve, reject) => {
      server!.listen(0, '127.0.0.1', () => {
        const addr = server!.address();
        if (addr && typeof addr === 'object')
          resolve({
            url: `http://127.0.0.1:${addr.port}/?token=${token}`,
            port: addr.port,
          });
        else reject(new Error('Failed to get server address'));
      });
      server!.on('error', (err) => {
        if (!serverStarted) {
          reject(err);
          return;
        }
        // Post-startup error: reject() no-ops here, so log + tear down instead.
        console.error('[filid] settings web server error:', err);
        void closeServer();
      });
    },
  );

  serverStarted = true;
  resetTimer();

  return {
    url,
    token,
    port,
    awaitSettled,
    close: closeServer,
  };
}
