import type { PolicySyncResult } from '../../../../../types/policy.js';
import type { SettingsPageState } from '../../types/settingsContract.js';
import type { SaveBody, SaveSummary } from '../../types/settingsTypes.js';

/** What every route handler may use; built once per server. */
export interface RouteContext {
  /** One-time token the guard requires. */
  token: string;
  /** Page markup holding the state placeholder. */
  settingsHtml: string;
  /** Assembles page state per GET /, so edits made elsewhere show on refresh. */
  loadState: () => SettingsPageState;
  /** Dry-runs the body. Nothing is written. */
  planSave: (body: SaveBody) => PolicySyncResult;
  /** Persists one save: policy first, configuration only when the new copy landed. */
  persistSave: (body: SaveBody) => SaveSummary;
  /** Resolves pending waiters with a saved event. */
  settleSaved: (summary: SaveSummary) => void;
  /** Settles waiters as closed and stops the server. */
  closeServer: () => Promise<void>;
  /** Restarts the idle countdown. */
  resetTimer: () => void;
}
