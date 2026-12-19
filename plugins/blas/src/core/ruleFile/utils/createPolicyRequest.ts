import type { RuleDocumentRequest } from '@ogham/agent-artifacts';

import { POLICY_FILENAME, POLICY_ID } from '../../../constants/policy.js';

/**
 * Request that deploys the policy and overwrites any drifted copy.
 *
 * @param composed - Text the deployed file must equal.
 * @returns A request whose `desired` and `replaceDrift` both hold the policy id.
 */
export function createPolicyRequest(composed: string): RuleDocumentRequest {
  return {
    documents: [
      { id: POLICY_ID, filename: POLICY_FILENAME, content: composed },
    ],
    desired: new Set([POLICY_ID]),
    replaceDrift: new Set([POLICY_ID]),
  };
}
