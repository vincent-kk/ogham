import { readNotepadAt } from './utils/readNotepadAt.js';

/**
 * Drop the notepad lines written at or before a time.
 * @param lines Nonblank notepad lines in file order.
 * @param through Latest time to clear, in the `toISOString` format.
 * @returns The lines to keep, in order: every line that is not a JSON object, has no `at` in the `toISOString` format, or has an `at` later than `through`. Times compare as strings.
 */
export function clearNotepadThrough(
  lines: string[],
  through: string,
): string[] {
  return lines.filter((line) => {
    const at = readNotepadAt(line);
    return at === undefined || at > through;
  });
}
