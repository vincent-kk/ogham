/**
 * Renders one line of the receivables report.
 * @param {import('./invoice.js').Invoice} invoice - invoice to render.
 * @param {number} today - current day.
 * @returns {string} e.g. "INV-1: open"
 */
export function reportLine(invoice, today) {
  const status = invoice.paidDay === null ? 'open' : 'paid';
  return `${invoice.number}: ${status}`;
}
