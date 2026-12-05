import type { MarkdownDocument } from '../../inspection/readMarkdownDocuments.js';
import { listItemContent } from '../../markdown/listItemContent.js';
import { listOpenLines } from '../../markdown/listOpenLines.js';

/** Source mark that makes a list item a rule the user set. */
const USER_MARK = '[user] ';

/**
 * Collect the user rules of Markdown documents.
 * @param documents Documents with their text.
 * @param skipped Document names to leave out.
 * @returns Every list item outside fenced code blocks whose content starts with `[user] `, as the item content trimmed (marker and numbering left out), in document and line order. Repeated lines are repeated.
 */
export function collectUserRules(
  documents: MarkdownDocument[],
  skipped: string[],
): string[] {
  return documents
    .filter(({ name }) => !skipped.includes(name))
    .flatMap(({ body }) =>
      listOpenLines(body).flatMap(({ text }) => {
        const content = listItemContent(text)?.trim();
        return content?.startsWith(USER_MARK) ? [content] : [];
      }),
    );
}
