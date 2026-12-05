/** An opening or closing fence line: up to three spaces, then a run of three or more backticks or tildes. */
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** One line of a Markdown document with its position in the original file. */
interface OpenLine {
  /** 1-based line number in the original text. */
  number: number;
  /** The line without its terminator. */
  text: string;
}

/**
 * List the lines of a Markdown document that lie outside fenced code blocks.
 * @param text Markdown body.
 * @returns Each line outside a fence, including blank lines, with its original 1-based number. Fence lines are not included; a block ends at a closing fence of the same character and at least the opening length, or at the end of the text.
 */
export function listOpenLines(text: string): OpenLine[] {
  const lines: OpenLine[] = [];
  let open: string | undefined;
  text.split(/\r?\n/).forEach((line, index) => {
    const run = FENCE.exec(line)?.[1];
    if (open === undefined)
      if (run) open = run;
      else lines.push({ number: index + 1, text: line });
    else if (run?.[0] === open[0] && run.length >= open.length)
      open = undefined;
  });
  return lines;
}
