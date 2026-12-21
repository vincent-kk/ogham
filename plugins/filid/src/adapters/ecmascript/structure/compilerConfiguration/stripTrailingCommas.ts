/**
 * Remove commas that directly precede a closing `}` or `]`, outside string literals.
 * @param text JSON text, already free of comments.
 * @returns The text without trailing commas.
 */
export function stripTrailingCommas(text: string): string {
  let result = '';
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === '"') {
      let end = index + 1;
      while (end < text.length && text[end] !== '"')
        end += text[end] === '\\' ? 2 : 1;
      result += text.slice(index, end + 1);
      index = end + 1;
    } else if (char === ',' && /^\s*[}\]]/.test(text.slice(index + 1))) {
      index += 1;
    } else {
      result += char;
      index += 1;
    }
  }
  return result;
}
