/**
 * Renders one refund line.
 * @param {string} id - refund id such as "REF-1".
 * @param {number} cents - integer refunded amount in cents.
 * @returns {string} e.g. "REF-1: -$4.50"
 */
export function refundLine(id, cents) {
  return `${id}: -$${(cents / 100).toFixed(2)}`;
}
