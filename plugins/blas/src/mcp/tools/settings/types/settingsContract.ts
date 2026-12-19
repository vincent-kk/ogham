import type { ConfigScope } from '@ogham/cross-platform';

import type { BlasConfig, Level } from '../../../../types/config.js';
import type { RuleManifest } from '../../../../types/manifest.js';
import type { PolicySyncResult } from '../../../../types/policy.js';

import type { SaveBody, SaveSummary, SettleEvent } from './settingsTypes.js';

/** Actions the settings tool accepts. */
export type SettingsAction = 'open' | 'status' | 'manifest' | 'plan' | 'sync';

/** Input of the settings tool; `plan` and `sync` require scope, level and tastes, and `sync` also a revision. */
export interface SettingsInput {
  /** Action to perform. */
  action: SettingsAction;
  /** Absolute workspace root; resolved by the platform helper when absent. */
  project_root?: string;
  /** Seconds `open` waits for a save, clamped to the declared range. */
  wait_seconds?: number;
  /** Scope to plan or sync. */
  scope?: ConfigScope | null;
  /** Revision level to compose. */
  level?: Level | null;
  /** Taste keys to compose; an empty array selects none. */
  tastes?: string[] | null;
  /** Revision returned by `plan`; a stale one writes nothing. */
  revision?: string | null;
}

/** Host-supplied call context. */
export interface SettingsToolExtra {
  /** Aborts the bounded wait of `open`. */
  signal?: AbortSignal;
}

/** State of one scope layer as the page and the status action report it. */
export interface LayerReport {
  /** Choices this scope shows. */
  config: BlasConfig;
  /** Path of the layer's configuration file, or null when none resolves. */
  configPath: string | null;
  /** Whether the layer's configuration file exists and parsed. */
  configExists: boolean;
  /** Path the policy file is deployed to, or null when the host has no rule channel. */
  target: string | null;
  /** Whether a policy file exists at the target. */
  deployed: boolean;
  /** Whether the deployed text equals the text composed from the choices. */
  inSync: boolean;
}

/** Choices the page offers, in the order it lists them. */
export interface SettingsOptions {
  /** Levels in rank order with the text of their rule line. */
  levels: { value: Level; title: string; description: string }[];
  /** Tastes in manifest order; `minLevel` is null when a taste fits every level. */
  tastes: {
    key: string;
    title: string;
    description: string;
    minLevel: Level | null;
  }[];
}

/** State injected into the settings page as `__BLAS_STATE__`. */
export interface SettingsPageState {
  /** Workspace root the page edits. */
  projectRoot: string;
  /** Scope the page opens on. */
  initialScope: ConfigScope;
  /** Both layers, so the scope toggle redraws without a round trip. */
  layers: { user: LayerReport; project: LayerReport };
  /** Levels and tastes the page offers. */
  options: SettingsOptions;
  /** Messages about unreadable or corrected configuration values. */
  warnings: string[];
}

/** Output of the settings tool; `action` repeats the input's value. */
export type SettingsOutput =
  | {
      action: 'open';
      status: 'saved' | 'closed' | 'pending';
      url: string;
      summary?: SaveSummary;
      message: string;
    }
  | {
      action: 'status';
      scope: ConfigScope;
      layers: { user: LayerReport; project: LayerReport };
      warnings: string[];
    }
  | { action: 'manifest'; manifest: RuleManifest }
  | {
      action: 'plan' | 'sync';
      scope: ConfigScope;
      config: BlasConfig;
      configWritten: boolean;
      result: PolicySyncResult;
    };

/** Everything a settings web server needs from its owner. */
export interface StartSettingsServerOptions {
  /** Page markup holding the state placeholder. */
  settingsHtml: string;
  /** Assembles the page state on every GET /, so outside edits show on refresh. */
  loadState: () => SettingsPageState;
  /** Dry-runs a body; writes nothing. */
  planSave: (body: SaveBody) => PolicySyncResult;
  /** Persists a body: policy first, configuration only when the new copy landed. */
  persistSave: (body: SaveBody) => SaveSummary;
  /** Idle milliseconds before the server closes itself; the declared default when absent. */
  idleMs?: number;
  /** Called once after the server has closed. */
  onClose?: () => void | Promise<void>;
}

/** A running settings web server. */
export interface SettingsServerInstance {
  /** Page address including the one-time token. */
  url: string;
  /** One-time token the guard requires. */
  token: string;
  /** Port bound on the loopback address. */
  port: number;
  /** Waits until the user saves or the page closes; `pending` on timeout or abort. */
  awaitSettled: (
    waitSeconds: number,
    signal?: AbortSignal,
  ) => Promise<SettleEvent>;
  /** Closes the server and settles waiters as closed. */
  close: () => Promise<void>;
}

/** Starts a settings web server. */
export type StartSettingsServer = (
  options: StartSettingsServerOptions,
) => Promise<SettingsServerInstance>;
