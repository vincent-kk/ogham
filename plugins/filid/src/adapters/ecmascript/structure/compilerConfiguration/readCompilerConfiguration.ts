import { readFileSync } from 'node:fs';

import { stripJsonComments } from './stripJsonComments.js';
import { stripTrailingCommas } from './stripTrailingCommas.js';

/**
 * Parse a compiler configuration file, tolerating a leading byte order mark, comments and trailing commas.
 * Tries the text as written, then without comments, then also without trailing commas.
 * @param filePath Absolute path of the configuration file.
 * @returns The parsed value, or `undefined` when the file is missing or never parses.
 */
export function readCompilerConfiguration(filePath: string): unknown {
  let text: string;
  try {
    text = readFileSync(filePath, 'utf8').replace(/^\u{FEFF}/u, '');
  } catch {
    return undefined;
  }
  const uncommented = stripJsonComments(text);
  for (const candidate of [
    text,
    uncommented,
    stripTrailingCommas(uncommented),
  ])
    try {
      return JSON.parse(candidate);
    } catch {
      continue;
    }
  return undefined;
}
