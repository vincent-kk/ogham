/** Shape of the strings `Date.prototype.toISOString` produces for years 0000 to 9999. */
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/**
 * Whether text is exactly what `Date.prototype.toISOString` would produce, so that timestamps compare in time order as strings.
 * @param value Candidate text.
 * @returns True for `YYYY-MM-DDTHH:mm:ss.sssZ` naming a real instant; false for other shapes and impossible dates such as February 30 or month 13.
 */
export function isIsoTimestamp(value: string): boolean {
  const time = Date.parse(value);
  return (
    ISO_TIMESTAMP.test(value) &&
    !Number.isNaN(time) &&
    new Date(time).toISOString() === value
  );
}
