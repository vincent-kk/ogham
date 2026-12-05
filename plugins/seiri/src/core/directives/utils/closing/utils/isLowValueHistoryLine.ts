import { DIRECTIVE_HISTORY_KINDS } from '../../../../../constants/directives.js';

/**
 * Whether a history line is among the first a truncation drops.
 * @param line One history line.
 * @returns True when the line is not a JSON object or its `kind` is `event`, missing or unknown; false for `decision`, `removal` and `abandoned`.
 */
export function isLowValueHistoryLine(line: string): boolean {
  try {
    const entry: unknown = JSON.parse(line);
    if (typeof entry !== 'object' || entry === null || !('kind' in entry))
      return true;
    const { kind } = entry;
    return (
      kind === 'event' ||
      !DIRECTIVE_HISTORY_KINDS.some((known) => known === kind)
    );
  } catch {
    return true;
  }
}
