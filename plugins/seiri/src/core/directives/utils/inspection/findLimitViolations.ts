import {
  DIRECTIVE_DOCUMENT_LIMITS,
  DIRECTIVE_EXTENSION_LIMIT,
  DIRECTIVE_EXTENSION_TOTAL_LIMIT,
} from '../../../../constants/directives.js';
import type { DirectiveViolation } from '../../../../types/directives.js';

const LIMITS: Readonly<Record<string, number>> = DIRECTIVE_DOCUMENT_LIMITS;

/** Name the total of the extension documents is reported under. */
const TOTAL_FILE = '*';

/**
 * Find documents that exceed their byte limit.
 * @param files Set files with their sizes on disk.
 * @returns One violation per document over its limit, in name order, then one for the extension documents together when their sizes add up past the total limit, reported under the file `*`. A standard document has its own limit; any other file is an extension document.
 */
export function findLimitViolations(
  files: { name: string; bytes: number }[],
): DirectiveViolation[] {
  const perFile = files
    .flatMap(({ name, bytes }) => {
      const limit = limitOf(name);
      return bytes > limit ? [overLimit(name, bytes, limit)] : [];
    })
    .sort((a, b) => a.file.localeCompare(b.file));
  const total = files
    .filter(({ name }) => !Object.hasOwn(LIMITS, name))
    .reduce((sum, { bytes }) => sum + bytes, 0);
  return total > DIRECTIVE_EXTENSION_TOTAL_LIMIT
    ? [
        ...perFile,
        overLimit(TOTAL_FILE, total, DIRECTIVE_EXTENSION_TOTAL_LIMIT),
      ]
    : perFile;
}

/** Byte limit of one document: its own for a standard document, the extension limit otherwise. */
function limitOf(name: string): number {
  return Object.hasOwn(LIMITS, name) ? LIMITS[name] : DIRECTIVE_EXTENSION_LIMIT;
}

/** An over_limit violation with the measured size and the limit. */
function overLimit(
  file: string,
  bytes: number,
  limit: number,
): DirectiveViolation {
  return {
    file,
    problem: 'over_limit',
    detail: `${bytes} bytes; limit ${limit}`,
  };
}
