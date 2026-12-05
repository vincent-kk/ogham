import { portableJoin, withFileLockSync } from '@ogham/cross-platform';

import { DIRECTIVE_LOG_FILES } from '../../../constants/directives.js';
import type { DirectiveClosing } from '../../../types/directives.js';

import { clearNotepadThrough } from './closing/clearNotepadThrough.js';
import { findDisplacedUserRules } from './closing/findDisplacedUserRules.js';
import { truncateHistory } from './closing/truncateHistory.js';
import { readRegularLog } from './closing/utils/readRegularLog.js';
import { writeKeptLines } from './closing/utils/writeKeptLines.js';
import { writeSnapshot } from './closing/writeSnapshot.js';
import { directiveDirectory } from './directiveDirectory.js';
import { inspectDirectiveSet } from './inspectDirectiveSet.js';

/**
 * Close a structured set's retrospective: clear the notepad through a time and cut an over-long history, all under the set's binding lock.
 * @param root Real checkout root.
 * @param set Existing path-safe set name.
 * @param through Latest notepad time to clear, already validated as `YYYY-MM-DDTHH:mm:ss.sssZ`.
 * @param userConfirmed True when the user approved dropping the user rules the last snapshot holds; it never waives a violation.
 * @returns The counts of cleared notepad lines, notepad lines left and dropped history lines; or, with no change made, the violations outside the notepad and history together with the user rules of the last snapshot that are missing now; unconfirmed missing rules also block.
 * @throws When the set is missing, has no entry document, or its lock is held; when the notepad or history is a link or directory, or cannot be read or written; when the snapshot cannot be copied or swapped. Both records are read and checked and the snapshot is swapped before either record is rewritten.
 */
export function closeRetrospective(
  root: string,
  set: string,
  through: string,
  userConfirmed = false,
): DirectiveClosing {
  const directory = directiveDirectory(root, set);
  if (!directory) throw new Error('Directive set does not exist');
  // The shared helper appends .lock to the target name; the lock is not re-entrant.
  const result = withFileLockSync(
    portableJoin(directory, 'binding'),
    (): DirectiveClosing => {
      const inspection = inspectDirectiveSet(root, set);
      if (!inspection?.structured)
        throw new Error('close requires a set with an index.md');
      const records: string[] = Object.values(DIRECTIVE_LOG_FILES);
      const violations = inspection.violations.filter(
        ({ file }) => !records.includes(file),
      );
      const displacedUserRules = findDisplacedUserRules(directory);
      if (violations.length || (displacedUserRules.length && !userConfirmed))
        return { closed: false, violations, displacedUserRules };

      const notepadPath = portableJoin(directory, DIRECTIVE_LOG_FILES.notepad);
      const historyPath = portableJoin(directory, DIRECTIVE_LOG_FILES.history);
      const notepad = readRegularLog(notepadPath) ?? [];
      const history = readRegularLog(historyPath) ?? [];
      const keptNotepad = clearNotepadThrough(notepad, through);
      const keptHistory = truncateHistory(history);
      const historyOverLimit = inspection.violations.some(
        ({ file, problem }) =>
          file === DIRECTIVE_LOG_FILES.history && problem === 'over_limit',
      );
      writeSnapshot(directory);
      if (keptNotepad.length < notepad.length)
        writeKeptLines(notepadPath, keptNotepad);
      if (keptHistory.length < history.length || historyOverLimit)
        writeKeptLines(historyPath, keptHistory);
      return {
        closed: true,
        clearedNotepadLines: notepad.length - keptNotepad.length,
        notepadLines: keptNotepad.length,
        droppedHistoryLines: history.length - keptHistory.length,
      };
    },
    { timeoutMs: 500, staleMs: 5_000 },
  );
  if (!result.acquired)
    throw new Error('Directive set is unavailable or its lock is held');
  return result.value;
}
