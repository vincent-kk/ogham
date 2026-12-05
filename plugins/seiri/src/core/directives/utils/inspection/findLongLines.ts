import { DIRECTIVE_LINE_LIMIT } from '../../../../constants/directives.js';
import type { DirectiveViolation } from '../../../../types/directives.js';
import { listOpenLines } from '../markdown/listOpenLines.js';

import type { MarkdownDocument } from './readMarkdownDocuments.js';

/**
 * Find Markdown lines longer than the line limit.
 * @param documents Markdown documents of a structured set.
 * @returns One violation per document that has a line over the limit, in document order, naming the first longest line by its original line number and its length in code points. Lines inside fenced code blocks are not measured.
 */
export function findLongLines(
  documents: MarkdownDocument[],
): DirectiveViolation[] {
  return documents.flatMap(({ name, body }): DirectiveViolation[] => {
    let longest = { number: 0, length: 0 };
    for (const { number, text } of listOpenLines(body)) {
      const length = [...text].length;
      if (length > longest.length) longest = { number, length };
    }
    return longest.length > DIRECTIVE_LINE_LIMIT
      ? [
          {
            file: name,
            problem: 'long_line',
            detail: `line ${longest.number}; ${longest.length} characters; limit ${DIRECTIVE_LINE_LIMIT}`,
          },
        ]
      : [];
  });
}
