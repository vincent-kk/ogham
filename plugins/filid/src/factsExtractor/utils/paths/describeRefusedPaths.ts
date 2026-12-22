import type { FileFactsExtraction } from '../../types/fileFacts.js';

/** Refused paths the message names; the count covers the rest. */
const SHOWN_PATH_LIMIT = 5;

/**
 * Describe the refused paths that signal a wrong `--root`.
 *
 * Only `missing` and `outside-project` count: `not-a-file` and `symlink` are
 * ordinary exclusions the summary tallies.
 *
 * @param rejected Refusals of one extraction, in request order.
 * @param rootArgument The `--root` value as the caller wrote it.
 * @returns The sentence to refuse the run with, or null when no refusal qualifies.
 */
export function describeRefusedPaths(
  rejected: FileFactsExtraction['rejected'],
  rootArgument: string,
): string | null {
  const unusable = rejected.filter(
    ({ reason }) => reason === 'missing' || reason === 'outside-project',
  );
  if (unusable.length === 0) return null;
  const shown = unusable
    .slice(0, SHOWN_PATH_LIMIT)
    .map(({ path }) => path)
    .join(', ');
  return `${unusable.length} listed path(s) are missing under --root ${rootArgument} or lie outside it (${shown}); nothing was written. Pass as --root the path the list was made for, or call facts status again if a listed file was deleted.`;
}
