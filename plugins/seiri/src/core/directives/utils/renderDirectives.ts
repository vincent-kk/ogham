import { portableJoin, readUtf8FileIfExistsSync } from '@ogham/cross-platform';

import {
  DIRECTIVE_DOCUMENT_LIMITS,
  DIRECTIVE_INDEX_FILE,
  DIRECTIVE_REQUIRED_READS,
} from '../../../constants/directives.js';
import type { DirectiveSetSummary } from '../../../types/directives.js';

import { directiveDirectory } from './directiveDirectory.js';
import { findLimitViolations } from './inspection/findLimitViolations.js';
import { listDirectiveFiles } from './listDirectiveFiles.js';

/**
 * Render a block of directives in one mode for all sets.
 * @param root Real checkout root.
 * @param sets Summaries of the selected sets.
 * @param budget Units available for the entire rendered block, including newlines.
 * @param measure Host length metric, using characters when omitted.
 * @returns Inline bodies when they fit and no entry document is over its limit, or set directory paths and a read instruction.
 * A structured set (one with an entry document) inlines only that document and names the required documents to read.
 * A structured set with documents over their limits, other than the entry document, gets a line counting them after its required-reads line or its path line.
 * A set with a document that cannot be read is rendered as a pointer with a line naming that file, in both modes, and the other sets render normally.
 */
export function renderDirectives(
  root: string,
  sets: DirectiveSetSummary[],
  budget: number,
  measure: (value: string) => number = (value) => value.length,
): string[] {
  const inline: string[] = [];
  const pointer: string[] = [];
  let oversized = false;
  for (const { set, files } of sets) {
    const directory = directiveDirectory(root, set);
    if (!directory) continue;
    const current = listDirectiveFiles(directory);
    const sizes = new Map(current.map(({ name, bytes }) => [name, bytes]));
    const structured = sizes.has(DIRECTIVE_INDEX_FILE);
    const present = structured
      ? [DIRECTIVE_INDEX_FILE]
      : files.filter((name) => sizes.has(name));
    if (!present.length) continue;
    const heading = `[seiri] Directives ${set}`;
    const bodies = present.map((name) => readBody(directory, name));
    const failed = present[bodies.indexOf(null)];
    if (failed) {
      const note = `${failed} could not be read.`;
      inline.push(heading, directory, note);
      pointer.push(heading, directory, note);
      continue;
    }
    inline.push(heading, ...(structured ? [directory] : []));
    pointer.push(heading, directory);
    present.forEach((name, index) =>
      inline.push(`--- ${name} ---`, bodies[index] ?? ''),
    );
    if (!structured) continue;
    const reads = DIRECTIVE_REQUIRED_READS.filter((name) => sizes.get(name));
    if (reads.length)
      inline.push(
        `Read ${reads.join(', ')} in that directory before continuing.`,
      );
    const limit = DIRECTIVE_DOCUMENT_LIMITS[DIRECTIVE_INDEX_FILE];
    if ((sizes.get(DIRECTIVE_INDEX_FILE) ?? 0) > limit) {
      oversized = true;
      pointer.push(`${DIRECTIVE_INDEX_FILE} exceeds ${limit} bytes; split it.`);
    }
    const over = findLimitViolations(current).filter(
      ({ file }) => file !== DIRECTIVE_INDEX_FILE,
    ).length;
    if (over) {
      const note = `Documents over their limits: ${over}; hold a retrospective first.`;
      inline.push(note);
      pointer.push(note);
    }
  }
  if (!oversized && (measure(inline.join('\n')) <= budget || !pointer.length))
    return inline;
  return [
    ...pointer,
    `Read ${DIRECTIVE_INDEX_FILE} in each directory before continuing; where there is none, reread every file except binding.json.`,
  ];
}

/** Read one document of a set, returning null when it is absent or its read fails. */
function readBody(directory: string, name: string): string | null {
  try {
    return readUtf8FileIfExistsSync(portableJoin(directory, `./${name}`));
  } catch {
    return null;
  }
}
