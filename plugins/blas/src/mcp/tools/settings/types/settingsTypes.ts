import type { ConfigScope } from '@ogham/cross-platform';
import { z } from 'zod';

import { LEVELS } from '../../../../constants/levels.js';
import type { BlasConfig } from '../../../../types/config.js';
import type { PolicySyncResult } from '../../../../types/policy.js';

/**
 * Body shared by POST /plan and POST /save.
 *
 * The preview runs the same judgment as the save without writing, which is
 * what lets the page show the composed policy before anything lands.
 */
export const SaveBodySchema = z.object({
  /** Layer the policy is deployed to and the choices are stored in. Required: a silent default would write the wrong file. */
  scope: z.enum(['user', 'project']),
  /** Writer choices to compose and store. */
  config: z.object({ level: z.enum(LEVELS), tastes: z.array(z.string()) }),
  /** Revision a preview returned; absent or stale means nothing is written. */
  revision: z.string().nullable().optional(),
});

/** A validated /plan or /save body. */
export type SaveBody = z.infer<typeof SaveBodySchema>;

/** Outcome of one persisted save; carried by a `saved` settle event and the tool response. */
export interface SaveSummary {
  /** Scope that was saved to. */
  scope: ConfigScope;
  /** Choices that were composed. */
  config: BlasConfig;
  /** True only when the new policy copy landed and the configuration file was written. */
  configWritten: boolean;
  /** Result of the policy deployment. */
  policy: PolicySyncResult;
}

/** Outcome of one bounded wait on the settings session. */
export type SettleEvent =
  | { kind: 'saved'; summary: SaveSummary }
  | { kind: 'closed' }
  | { kind: 'pending' };
