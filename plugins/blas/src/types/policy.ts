import type {
  ArtifactOutcome,
  ArtifactPartialFailure,
} from '@ogham/agent-artifacts';
import type { ConfigScope } from '@ogham/cross-platform';

/** State of the deployed policy file for one scope layer. */
export interface PolicyLayerStatus {
  /** Path the policy file is deployed to, or null when no target resolves. */
  target: string | null;
  /** Whether a policy file exists at the target. */
  deployed: boolean;
  /** Whether the copy the host reads equals the text composed from the configuration. */
  inSync: boolean;
  /** Text read from the deployed file, or null when none was read. */
  deployedText: string | null;
}

/** Result of retiring or inspecting the policy file of the other scope. */
export interface PolicyScopeReport {
  /** Scope the report describes. */
  scope: ConfigScope;
  /** Path of the other scope's policy file. */
  target: string;
  /** Whether the file was removed. */
  removed: boolean;
  /** Per-file failures that did not stop the run. */
  partialFailures?: readonly ArtifactPartialFailure[];
}

/** Outcome of planning or applying one policy deployment. */
export interface PolicySyncResult {
  /** True when the chosen scope holds the composed text after the run; false for a plan, a stale revision and a failed write. */
  landed: boolean;
  /** True only when the run landed and no copy remains at the other scope. */
  applied: boolean;
  /** Per-artifact outcomes reported by the writer. */
  outcomes: readonly ArtifactOutcome[];
  /** Text composed from the configuration. */
  composed: string;
  /** Text found at the target before the run, or null. */
  deployed: string | null;
  /** Path the policy is written to, or null when no target resolves. */
  target: string | null;
  /** Token binding the plan to its target and selection, when one was computed. */
  revision?: string;
  /** Report on the other scope's policy file. */
  otherScope?: PolicyScopeReport;
  /** Per-file failures that did not stop the run. */
  partialFailures?: readonly ArtifactPartialFailure[];
}
