/** A list marker, either a bullet or an ordered number with a period, followed by whitespace. */
const LIST_MARKER = /^\s*(?:[-*+]|\d+\.)\s+/;

/**
 * Read the content of a Markdown list item line.
 * @param line One line of a document, outside fenced code blocks.
 * @returns The text after the list marker, or undefined when the line is not a list item.
 */
export function listItemContent(line: string): string | undefined {
  const marker = LIST_MARKER.exec(line);
  return marker ? line.slice(marker[0].length) : undefined;
}
