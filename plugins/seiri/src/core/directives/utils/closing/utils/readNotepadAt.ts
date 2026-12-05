import { isIsoTimestamp } from '../../isIsoTimestamp.js';

/**
 * Read the time of a notepad line.
 * @param line One nonblank notepad line.
 * @returns The line's `at` when the line is a JSON object whose `at` is a valid ISO time; undefined otherwise.
 */
export function readNotepadAt(line: string): string | undefined {
  try {
    const entry: unknown = JSON.parse(line);
    if (typeof entry !== 'object' || entry === null || !('at' in entry))
      return undefined;
    const { at } = entry;
    return typeof at === 'string' && isIsoTimestamp(at) ? at : undefined;
  } catch {
    return undefined;
  }
}
