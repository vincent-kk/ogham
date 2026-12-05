import { DIRECTIVE_NOTEPAD_DUE_BYTES } from '../../../../../constants/directives.js';
import {
  appendDirectiveLog,
  countNotepadLines,
  inspectDirectiveSet,
  measureNotepadBytes,
  summarizeDirectiveSet,
} from '../../../../../core/directives/index.js';
import type {
  DirectiveLog,
  DirectivesResult,
  DirectiveViolation,
} from '../../../../../types/directives.js';

/** Longest accepted entry text, in characters; notepad and history entries are short notes. */
const MAX_TEXT_LENGTH = 4096;

/**
 * Inspect the set after the line is written; the write already succeeded, so a failing inspection must not turn the append into an error.
 * @param root Checkout that owns the set.
 * @param set Existing set name.
 * @returns The structure violations, or an empty list when the set is unstructured or the inspection throws.
 */
function inspectAfterAppend(root: string, set: string): DirectiveViolation[] {
  try {
    return inspectDirectiveSet(root, set)?.violations ?? [];
  } catch {
    return [];
  }
}

/**
 * Validate an append request, write the line, and report the set afterwards.
 * @param root Checkout that owns the set.
 * @param set Existing set name.
 * @param log Requested record, which must be `notepad` or `history`.
 * @param text Entry content; nonblank after trimming and at most 4,096 characters.
 * @param now Clock value in epoch milliseconds, stamped by the core append.
 * @returns The set summary after the write with the notepad line and byte counts, the structure violations (empty when the inspection itself fails after the write), and whether a retrospective is due: the notepad has reached 6,144 bytes or a document is over its limit.
 * @throws When `log` or `text` is invalid; an over-long `text` is reported with its length and how to retry. Also when the set cannot be written because it is gone, unwritable or locked.
 */
export function appendRecord(
  root: string,
  set: string,
  log: DirectiveLog | undefined,
  text: string | undefined,
  now: number,
): DirectivesResult {
  if (log !== 'notepad' && log !== 'history')
    throw new Error('append requires log to be notepad or history');
  if (!text?.trim()) throw new Error('append requires nonblank text');
  if (text.length > MAX_TEXT_LENGTH)
    throw new Error(
      `append text is ${text.length} characters; the limit is ${MAX_TEXT_LENGTH}. Shorten it to the essentials or split it into several entries, then call append again. Never write the log file directly.`,
    );
  if (!appendDirectiveLog(root, set, log, text, now))
    throw new Error('Directive set is unavailable or its lock is held');
  const summary = summarizeDirectiveSet(root, set);
  if (!summary) throw new Error('Directive set does not exist');
  const notepadBytes = measureNotepadBytes(root, set);
  const violations = inspectAfterAppend(root, set);
  return {
    ...summary,
    status: 'ok',
    op: 'append',
    log,
    notepadLines: countNotepadLines(root, set),
    notepadBytes,
    retrospectiveDue:
      notepadBytes >= DIRECTIVE_NOTEPAD_DUE_BYTES ||
      violations.some(({ problem }) => problem === 'over_limit'),
    violations,
  };
}
