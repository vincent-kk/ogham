import { openBrowser, pluginRoot, projectRoot } from '@ogham/cross-platform';

import {
  DEFAULT_WAIT_SECONDS,
  MAX_WAIT_SECONDS,
  Route,
} from '../../../../constants/http.js';
import { loadPolicySource } from '../../../../core/index.js';
import type {
  SettingsInput,
  SettingsOutput,
  SettingsServerInstance,
  SettingsToolExtra,
  StartSettingsServer,
} from '../types/settingsContract.js';
import { buildSettingsState } from '../utils/buildSettingsState.js';
import { loadSettingsHtml } from '../utils/loadSettingsHtml.js';
import { persistSave } from '../utils/persistSave.js';
import { planSave } from '../utils/planSave.js';

interface ActiveServer extends SettingsServerInstance {
  projectRoot: string;
  /** True once a save applied, whether or not a call was waiting for it; the next open call shows the page again. */
  saved: boolean;
}

let currentServer: ActiveServer | null = null;

/**
 * Start (or reuse) the local settings server, open the browser form, then
 * long-poll until the user saves, closes the page, or the bounded wait
 * elapses.
 *
 * `pending` keeps the server alive so a repeat call resumes the same
 * session. A save keeps the server too, so the open tab still works, but the
 * next call opens the browser again because the user may have closed that
 * tab. The module keeps one server; a request for another project
 * replaces it.
 *
 * @param input - Tool input; `project_root` picks the workspace and
 *   `wait_seconds` is clamped to the declared range.
 * @param startServer - Starts the web server; passed in because this helper
 *   does not import its owner's child module.
 * @param extra - Call context whose `signal` ends the wait early as `pending`.
 * @returns The settle state with a message; terminal states carry the
 *   token-less origin and `pending` carries the full address.
 * @throws Error when the plugin directory or the settings page asset cannot be located.
 */
export async function openSettingsPage(
  input: SettingsInput,
  startServer: StartSettingsServer,
  extra?: SettingsToolExtra,
): Promise<SettingsOutput> {
  const root = projectRoot(input.project_root);
  const plugin = pluginRoot();
  if (plugin === null)
    throw new Error(
      'Cannot locate the blas plugin directory, so the rule lines it ships are unreachable. Reinstall the plugin, or retry once CLAUDE_PLUGIN_ROOT is set.',
    );

  if (currentServer && currentServer.projectRoot !== root)
    await currentServer.close();

  if (!currentServer) {
    const handle = await startServer({
      settingsHtml: loadSettingsHtml(),
      loadState: () => buildSettingsState(root, loadPolicySource(plugin)),
      planSave: (body) => planSave(root, loadPolicySource(plugin), body),
      persistSave: (body) => {
        const summary = persistSave(root, loadPolicySource(plugin), body);
        if (currentServer && summary.policy.applied) currentServer.saved = true;
        return summary;
      },
      onClose: () => {
        currentServer = null;
      },
    });
    currentServer = { ...handle, projectRoot: root, saved: false };
    openBrowser(handle.url);
  } else if (currentServer.saved) {
    currentServer.saved = false;
    openBrowser(currentServer.url);
  }

  const server = currentServer;
  // server.url carries a one-time token; terminal states return the
  // token-less origin so the token is never echoed once the flow ends.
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
