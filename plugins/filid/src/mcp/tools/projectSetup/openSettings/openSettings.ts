import { openBrowser, projectRoot } from '@ogham/cross-platform';

import type { SaveSummary } from './types/settingsTypes.js';
import { buildSettingsState } from './utils/buildSettingsState.js';
import { loadSettingsHtml } from './utils/loadSettingsHtml.js';
import { persistSave } from './utils/persistSave.js';
import {
  type SettingsServerInstance,
  startSettingsServer,
} from './webServer/index.js';

/** Default bounded wait for one settings-page interaction. */
export const DEFAULT_WAIT_SECONDS = 300;
/** Maximum bounded wait accepted by the settings child. */
export const MAX_WAIT_SECONDS = 600;

/** Input accepted by the settings-session child. */
export interface OpenSettingsInput {
  path?: string;
  waitSeconds?: number;
}

/** Subset of the MCP request extra this handler consumes. */
export interface OpenSettingsToolExtra {
  signal?: AbortSignal;
}

/** Saved, closed, or resumable outcome of one bounded settings wait. */
export interface OpenSettingsOutput {
  status: 'saved' | 'closed' | 'pending';
  url: string;
  summary?: SaveSummary;
  message: string;
}

interface ActiveServer extends SettingsServerInstance {
  projectRoot: string;
  /** True once a save succeeded, whether or not a call was waiting for it; the next open call shows the page again. */
  saved: boolean;
}

let currentServer: ActiveServer | null = null;
/** Serializes startup and project replacement for the MCP module singleton. */
let starting: Promise<void> | null = null;

/**
 * `project_setup` settings action: start (or reuse) the local settings server, open the
 * browser form, then long-poll until the user saves, the page closes, or
 * the bounded wait elapses. `pending` keeps the server alive — a repeat
 * call resumes waiting on the same session. After a save, the next call opens
 * the browser again, because the user may have closed the tab.
 */
export async function handleOpenSettings(
  input: OpenSettingsInput,
  extra?: OpenSettingsToolExtra,
): Promise<OpenSettingsOutput> {
  const root = projectRoot(input.path);

  while (starting) await starting;
  if (!currentServer || currentServer.projectRoot !== root) {
    starting = (async () => {
      if (currentServer) await currentServer.close();
      const handle = await startSettingsServer({
        settingsHtml: loadSettingsHtml(),
        loadState: () => buildSettingsState(root),
        persistSave: (body) => {
          const summary = persistSave(root, body);
          active.saved = true;
          return summary;
        },
        onClose: () => {
          if (currentServer === active) currentServer = null;
        },
      });
      const active: ActiveServer = {
        ...handle,
        projectRoot: root,
        saved: false,
      };
      currentServer = active;
      // openBrowser no-ops under OGHAM_NO_BROWSER (e2e runs, headless hosts);
      // the URL still returns so callers can surface it.
      openBrowser(handle.url);
    })();
    try {
      await starting;
    } finally {
      starting = null;
    }
  } else if (currentServer.saved) {
    currentServer.saved = false;
    openBrowser(currentServer.url);
  }

  const server = currentServer!;
  // server.url carries a one-time auth token in its query string. Only the
  // browser (opened above) and a manual reopen of a still-pending page need
  // it, so terminal states return the token-less base URL and never echo the
  // token once the flow ends. Loopback binding + Host/Origin/token checks
  // bound the residual risk of the token that pending responses still surface.
  const baseUrl = new URL(server.url).origin + '/';
  const wait = Math.min(
    Math.max(input.waitSeconds ?? DEFAULT_WAIT_SECONDS, 1),
    MAX_WAIT_SECONDS,
  );
  const event = await server.awaitSettled(wait, extra?.signal);

  if (event.kind === 'saved')
    return {
      status: 'saved',
      url: baseUrl,
      summary: event.summary,
      message: 'Settings saved. Continue with the persisted config.',
    };
  if (event.kind === 'closed')
    return {
      status: 'closed',
      url: baseUrl,
      message:
        'Settings page closed without saving. Existing config is unchanged.',
    };
  return {
    status: 'pending',
    url: server.url,
    message: `No submission within ${wait}s. The page is still open — call project_setup with action "settings" again to keep waiting, or proceed with the existing config.`,
  };
}
