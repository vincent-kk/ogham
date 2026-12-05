import { DIRECTIVE_INDEX_FILE } from '../../../constants/directives.js';
import type { DirectiveInspection } from '../../../types/directives.js';

import { countNotepadLines } from './countNotepadLines.js';
import { directiveDirectory } from './directiveDirectory.js';
import { findIndexViolations } from './inspection/findIndexViolations.js';
import { findInvalidLogLines } from './inspection/findInvalidLogLines.js';
import { findLimitViolations } from './inspection/findLimitViolations.js';
import { findLongLines } from './inspection/findLongLines.js';
import { findUntaggedRules } from './inspection/findUntaggedRules.js';
import { readMarkdownDocuments } from './inspection/readMarkdownDocuments.js';
import { listDirectiveFiles } from './listDirectiveFiles.js';

/**
 * Check a directive set against the structured-set contract.
 * @param root Real checkout root.
 * @param set Kebab-case name of the set to inspect.
 * @returns The inspection, or undefined for a missing set. A set without an entry document is unstructured and reports no violations; a Markdown file or record refused to the reader is an unreadable violation, and an unreadable entry document adds its unreadable violation to the size violations and skips every content check.
 * @throws For read failures other than a missing file or denied access.
 */
export function inspectDirectiveSet(
  root: string,
  set: string,
): DirectiveInspection | undefined {
  const directory = directiveDirectory(root, set);
  if (!directory) return undefined;
  const files = listDirectiveFiles(directory);
  const names = files.map(({ name }) => name);
  const notepadLines = countNotepadLines(root, set);
  if (!names.includes(DIRECTIVE_INDEX_FILE))
    return { structured: false, violations: [], notepadLines };
  const limits = findLimitViolations(files);
  const { documents, unreadable } = readMarkdownDocuments(directory, names);
  const entry = documents.find(({ name }) => name === DIRECTIVE_INDEX_FILE);
  if (!entry)
    return {
      structured: true,
      violations: [...limits, ...unreadable],
      notepadLines,
    };
  return {
    structured: true,
    violations: [
      ...limits,
      ...unreadable,
      ...findIndexViolations(names, entry.body),
      ...findLongLines(documents),
      ...findUntaggedRules(documents),
      ...findInvalidLogLines(directory, names),
    ],
    notepadLines,
  };
}
