import {
  closeRetrospective,
  isIsoTimestamp,
  summarizeDirectiveSet,
} from '../../../../../core/directives/index.js';
import type { DirectivesResult } from '../../../../../types/directives.js';

/**
 * Validate a close request, close the retrospective, and report the set afterwards.
 * @param root Checkout that owns the set.
 * @param set Existing set name.
 * @param through Latest notepad time to clear; must be `YYYY-MM-DDTHH:mm:ss.sssZ` naming a real instant, the format `toISOString` produces.
 * @param userConfirmed True when the user approved dropping user rules; waives only displaced user rules.
 * @returns The set summary after the close with the cleared, remaining and dropped counts, or `rejected` with the blocking violations and the displaced user rules when either stops the close; a rejection changes nothing.
 * @throws When `through` is missing or malformed, the set has no `index.md`, its lock is held, or a record is a link or cannot be rewritten.
 */
export function closeRecord(
  root: string,
  set: string,
  through: string | undefined,
  userConfirmed?: boolean,
): DirectivesResult {
  if (through === undefined || !isIsoTimestamp(through))
    throw new Error(
      'close requires through as an ISO 8601 UTC time with milliseconds, such as 2026-05-06T07:08:09.010Z',
    );
  const closing = closeRetrospective(
    root,
    set,
    through,
    userConfirmed === true,
  );
  const summary = summarizeDirectiveSet(root, set);
  if (!summary) throw new Error('Directive set does not exist');
  if (!closing.closed)
    return {
      ...summary,
      status: 'rejected',
      op: 'close',
      violations: closing.violations,
      displacedUserRules: closing.displacedUserRules,
    };
  return {
    ...summary,
    status: 'ok',
    op: 'close',
    clearedNotepadLines: closing.clearedNotepadLines,
    notepadLines: closing.notepadLines,
    droppedHistoryLines: closing.droppedHistoryLines,
  };
}
