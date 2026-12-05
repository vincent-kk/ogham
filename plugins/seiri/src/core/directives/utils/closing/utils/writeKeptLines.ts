import { writeFileAtomicallySync } from '@ogham/cross-platform';

/**
 * Replace a log's content with the lines that remain, atomically.
 * @param path Existing log file path.
 * @param lines Lines to keep, in order, without line terminators.
 * @throws For write failures such as missing permissions; the previous content then stays intact.
 */
export function writeKeptLines(path: string, lines: string[]): void {
  writeFileAtomicallySync(path, lines.length ? `${lines.join('\n')}\n` : '');
}
