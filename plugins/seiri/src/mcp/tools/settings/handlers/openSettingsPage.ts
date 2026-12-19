import { openBrowser, pluginRoot, projectRoot } from '@ogham/cross-platform';

import { Route } from '../../../../constants/http.js';
import type {
  SettingsInput,
  SettingsOutput,
  SettingsToolExtra,
} from '../types/settingsContract.js';
import { buildSettingsState } from '../utils/buildSettingsState.js';
import { loadSettingsHtml } from '../utils/loadSettingsHtml.js';
import { persistSave } from '../utils/persistSave.js';
import { planSave } from '../utils/planSave.js';
import {
  type SettingsServerInstance,
  startSettingsServer,
} from '../webServer/index.js';

export const DEFAULT_WAIT_SECONDS = 300;
export const MAX_WAIT_SECONDS = 600;

interface ActiveServer extends SettingsServerInstance {
  projectRoot: string;
  /** True once a save succeeded, whether or not a call was waiting for it; the next open call shows the page again. */
  saved: boolean;
}

let currentServer: ActiveServer | null = null;

/**
 * Start (or reuse) the local settings server, open the browser form, then
 * long-poll until the user saves, closes the page, or the bounded wait
 * elapses.
 *
 * The wait is what lets the setup skill continue in the same turn instead
 * of handing the user a URL and stopping. `pending` keeps the server
 * alive so a repeat call resumes the same session. After a save, the next
 * call opens the browser again, because the user may have closed the tab.
 */
export async function openSettingsPage(
  input: SettingsInput,
  extra?: SettingsToolExtra,
): Promise<SettingsOutput> {
  const root = projectRoot(input.project_root);
  const plugin = pluginRoot();
  if (plugin === null)
    throw new Error(
      'Cannot locate the seiri plugin directory, so the rule templates it ships are unreachable. Reinstall the plugin, or retry once CLAUDE_PLUGIN_ROOT is set.',
    );

  // A server bound to another project cannot serve this one — replace it.
  if (currentServer && currentServer.projectRoot !== root)
    await currentServer.close();

  if (!currentServer) {
    const handle = await startSettingsServer({
      settingsHtml: loadSettingsHtml(),
      loadState: () => buildSettingsState(root, plugin),
      planSave: (body) => planSave(root, plugin, body),
      persistSave: (body) => {
        const summary = persistSave(root, plugin, body);
        if (currentServer && summary.ruleDocs.applied)
          currentServer.saved = true;
        return summary;
      },
      onClose: () => {
        currentServer = null;
      },
    });
    currentServer = { ...handle, projectRoot: root, saved: false };
    // openBrowser honours OGHAM_NO_BROWSER (e2e / headless) and no-ops on
    // failure; the URL is returned regardless so callers can surface it.
    openBrowser(handle.url);
  } else if (currentServer.saved) {
    currentServer.saved = false;
    openBrowser(currentServer.url);
  }

  const server = currentServer;
  // server.url carries a one-time token. Only the browser opened above and
  // a manual reopen of a still-pending page need it, so terminal states
  // return the token-less origin and never echo it once the flow ends.
  const baseUrl = `${new URL(server.url).origin}${Route.ROOT}`;
  const wait = Math.min(
    Math.max(input.wait_seconds ?? DEFAULT_WAIT_SECONDS, 1),
    MAX_WAIT_SECONDS,
  );
  const event = await server.awaitSettled(wait, extra?.signal);

  if (event.kind === 'saved')
    return {
      action: 'open',
      status: 'saved',
      url: baseUrl,
      summary: event.summary,
      message: 'Settings saved. Continue with the persisted configuration.',
    };

  if (event.kind === 'closed')
    return {
      action: 'open',
      status: 'closed',
      url: baseUrl,
      message:
        'Settings page closed without saving. The existing configuration is unchanged.',
    };

  return {
    action: 'open',
    status: 'pending',
    url: server.url,
    message: `No submission within ${wait}s. The page is still open — call settings with action "open" again to keep waiting, or proceed with the existing configuration.`,
  };
}
