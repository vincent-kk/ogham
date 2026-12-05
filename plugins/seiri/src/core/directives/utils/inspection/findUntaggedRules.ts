import type { DirectiveViolation } from '../../../../types/directives.js';
import { listItemContent } from '../markdown/listItemContent.js';
import { listOpenLines } from '../markdown/listOpenLines.js';

import type { MarkdownDocument } from './readMarkdownDocuments.js';

/** Source marks every list item of the principles document starts with. */
const SOURCE_MARKS = ['[user] ', '[agent] '];

/**
 * Find principles that do not say who set them.
 * @param documents Markdown documents of a structured set.
 * @returns One violation for `principles.md` when a list item outside fenced code blocks does not start with `[user] ` or `[agent] `, naming the first such line and the count of such items; none when the document is absent or every item is marked.
 */
export function findUntaggedRules(
  documents: MarkdownDocument[],
): DirectiveViolation[] {
  const principles = documents.find(({ name }) => name === 'principles.md');
  const untagged = listOpenLines(principles?.body ?? '').filter(({ text }) => {
    const content = listItemContent(text);
    return (
      content !== undefined &&
      !SOURCE_MARKS.some((mark) => content.startsWith(mark))
    );
  });
  return untagged.length
    ? [
        {
          file: 'principles.md',
          problem: 'untagged',
          detail: `line ${untagged[0].number}; ${untagged.length} items`,
        },
      ]
    : [];
}
