import { readMarkdownDocuments } from '../inspection/readMarkdownDocuments.js';
import { listDirectiveFiles } from '../listDirectiveFiles.js';

import { collectUserRules } from './utils/collectUserRules.js';
import { locateSnapshot } from './utils/locateSnapshot.js';

/**
 * Find the user rules of the last snapshot that the current documents no longer hold.
 * @param directory Validated set directory.
 * @returns The snapshot rules as list item content, trimmed (`[user] keep`; marker and numbering left out), once for each occurrence missing: a rule counts as present when the current `.md` documents together hold it at least as many times as the snapshot, wherever it sits. A document that cannot be read is left out on both sides. Empty when no snapshot exists.
 * @throws For read failures other than a missing file or denied access.
 */
export function findDisplacedUserRules(directory: string): string[] {
  const snapshot = locateSnapshot(directory);
  if (!snapshot) return [];
  const names = (path: string) =>
    listDirectiveFiles(path).map(({ name }) => name);
  const before = readMarkdownDocuments(snapshot, names(snapshot));
  const after = readMarkdownDocuments(directory, names(directory));
  const skipped = [...before.unreadable, ...after.unreadable].map(
    ({ file }) => file,
  );
  const remaining = collectUserRules(after.documents, skipped);
  const displaced: string[] = [];
  for (const rule of collectUserRules(before.documents, skipped)) {
    const index = remaining.indexOf(rule);
    if (index === -1) displaced.push(rule);
    else remaining.splice(index, 1);
  }
  return displaced;
}
