import {
  DIRECTIVE_HISTORY_TRIM_ABOVE,
  DIRECTIVE_HISTORY_TRIM_TO,
} from '../../../../constants/directives.js';

import { isLowValueHistoryLine } from './utils/isLowValueHistoryLine.js';

/**
 * Cut a history down to its target size by dropping the least valuable lines.
 * @param lines Nonblank history lines in file order, oldest first.
 * @returns The lines unchanged when the final content is at most 32,768 UTF-8 bytes; otherwise the survivors in their original order once the content fits 16,384 bytes. The content counts the kept lines joined by line feeds plus a trailing one. Lines that are `event`, lack a kind, have an unknown kind or are not JSON go first, oldest first, then the rest oldest first.
 */
export function truncateHistory(lines: string[]): string[] {
  const entries = lines.map((line, index) => ({
    index,
    cost: Buffer.byteLength(line) + 1,
    lowValue: isLowValueHistoryLine(line),
  }));
  let total = entries.reduce((sum, { cost }) => sum + cost, 0);
  if (total <= DIRECTIVE_HISTORY_TRIM_ABOVE) return lines;
  const dropped: boolean[] = [];
  const order = [
    ...entries.filter(({ lowValue }) => lowValue),
    ...entries.filter(({ lowValue }) => !lowValue),
  ];
  for (const { index, cost } of order) {
    if (total <= DIRECTIVE_HISTORY_TRIM_TO) break;
    dropped[index] = true;
    total -= cost;
  }
  return lines.filter((_, index) => !dropped[index]);
}
