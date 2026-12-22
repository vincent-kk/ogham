/**
 * Renders one payment line.
 * @param {string} id - payment id such as "PAY-1".
 * @param {number} cents - integer amount in cents.
 * @returns {string} e.g. "PAY-1: $4.50"
 */
export function paymentLine(id, cents) {
  return `${id}: $${(cents / 100).toFixed(2)}`;
}
