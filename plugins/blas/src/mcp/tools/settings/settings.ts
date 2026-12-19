import { openSettingsPage } from './handlers/openSettingsPage.js';
import { runHeadlessAction } from './handlers/runHeadlessAction.js';
import type {
  SettingsInput,
  SettingsOutput,
  SettingsToolExtra,
} from './types/settingsContract.js';
import { startSettingsServer } from './webServer/index.js';

/**
 * Dispatch the unified settings surface by its explicit action.
 *
 * @param input - Tool input; `action` selects the path.
 * @param extra - Call context; its `signal` bounds the wait of `open`.
 * @returns Output whose `action` repeats the input's.
 * @throws Error when the action's own requirements are not met.
 */
export async function handleSettings(
  input: SettingsInput,
  extra?: SettingsToolExtra,
): Promise<SettingsOutput> {
  if (input.action === 'open')
    return openSettingsPage(input, startSettingsServer, extra);
  return runHeadlessAction(input);
}
