import type {
  DirectoryRuleTarget,
  SectionArtifactTarget,
} from '@ogham/agent-artifacts';
import {
  readSection,
  readUtf8FileIfExistsSync,
  sectionMarkers,
} from '@ogham/cross-platform';

import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { POLICY_FILENAME } from '../../../constants/policy.js';

/**
 * Read the policy text a target currently holds.
 *
 * @param target - Channel the policy is deployed to.
 * @param path - File to read: the policy file for a directory channel, the instruction file for a section channel.
 * @returns The file text, the trimmed section body for a section channel, or null when the file or section is absent.
 */
export function readDeployedPolicy(
  target: DirectoryRuleTarget | SectionArtifactTarget,
  path: string,
): string | null {
  const text = readUtf8FileIfExistsSync(path);
  if (text === null || target.kind === 'directory') return text;
  return readSection(
    text,
    sectionMarkers(PLUGIN_NAME.toUpperCase(), POLICY_FILENAME),
  );
}
