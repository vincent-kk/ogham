import { DIRECTIVE_LOG_FILES } from '../../../constants/directives.js';

import { directiveDirectory } from './directiveDirectory.js';
import { listDirectiveFiles } from './listDirectiveFiles.js';

/**
 * Measure the notepad of a set from its metadata without reading it.
 * @param root Real checkout root.
 * @param set Kebab-case set name.
 * @returns The notepad size in UTF-8 bytes; 0 when the set is absent or has no notepad that is a regular file of the set.
 */
export function measureNotepadBytes(root: string, set: string): number {
  const directory = directiveDirectory(root, set);
  if (!directory) return 0;
  const notepad = DIRECTIVE_LOG_FILES.notepad;
  return (
    listDirectiveFiles(directory).find(({ name }) => name === notepad)?.bytes ??
    0
  );
}
