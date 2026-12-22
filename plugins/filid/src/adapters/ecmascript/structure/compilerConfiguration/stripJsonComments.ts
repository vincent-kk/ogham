/**
 * Remove `//` and block comments from JSON text, leaving string literals intact.
 * @param text JSON text that may carry comments.
 * @returns The text without comments; newlines of line comments are kept so
 * positions in error messages stay meaningful.
 */
export function stripJsonComments(text: string): string {
  let result = '';
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    const pair = text.slice(index, index + 2);
    if (char === '"') {
      let end = index + 1;
      while (end < text.length && text[end] !== '"')
        end += text[end] === '\\' ? 2 : 1;
      result += text.slice(index, end + 1);
      index = end + 1;
    } else if (pair === '//') {
      const newline = text.indexOf('\n', index);
      index = newline === -1 ? text.length : newline;
    } else if (pair === '/*') {
      const close = text.indexOf('*/', index + 2);
      index = close === -1 ? text.length : close + 2;
    } else {
      result += char;
      index += 1;
    }
  }
  return result;
}
