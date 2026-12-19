import type { ArtifactHost } from '@ogham/agent-artifacts';
import { resolveRuntimeHost } from '@ogham/cross-platform';

/**
 * Map the running host to the host a rule channel exists for.
 *
 * @param env - Environment the host is detected from.
 * @returns `claude` for Claude and Antigravity, `codex` for Codex, null for any other host.
 */
export function resolveArtifactHost(
  env: Readonly<Record<string, string | undefined>> = process.env,
): ArtifactHost | null {
  const host = resolveRuntimeHost(env);
  if (host === 'codex') return 'codex';
  if (host === 'claude' || host === 'agy') return 'claude';
  return null;
}
