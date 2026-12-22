/**
 * Computes the transfer fee, 2% of the amount.
 * @param {number} cents - integer transferred amount in cents.
 * @returns {number} fee in whole cents
 */
export function transferFee(cents) {
  return Math.round(cents * 0.02);
}
