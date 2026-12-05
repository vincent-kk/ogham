import type { DirectiveViolation } from '../../../../types/directives.js';

import { readSetFile } from './readSetFile.js';

/** A Markdown document of a set that was read. */
export interface MarkdownDocument {
  /** Path relative to the set. */
  name: string;
  /** Full text of the document. */
  body: string;
}

/** Documents read from a set and the ones refused to the reader. */
interface MarkdownDocuments {
  /** Documents that were read, in the order of the names given. */
  documents: MarkdownDocument[];
  /** One unreadable violation for each document whose read was refused. */
  unreadable: DirectiveViolation[];
}

/**
 * Read every Markdown file of a set.
 * @param directory Validated set directory.
 * @param names Relative file names present in the set; only those ending in `.md` are read.
 * @returns The texts, and an unreadable violation with the error code for each file refused to the reader.
 * @throws For read failures other than a missing file or denied access.
 */
export function readMarkdownDocuments(
  directory: string,
  names: string[],
): MarkdownDocuments {
  const result: MarkdownDocuments = { documents: [], unreadable: [] };
  for (const name of names.filter((value) => value.endsWith('.md'))) {
    const { body, error } = readSetFile(directory, name);
    if (error !== undefined)
      result.unreadable.push({
        file: name,
        problem: 'unreadable',
        detail: error,
      });
    else if (body !== null) result.documents.push({ name, body });
  }
  return result;
}
