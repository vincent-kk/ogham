/**
 * Computes the transfer fee: 3% of the amount, free under 1000 cents.
 * @param {number} cents - integer transferred amount in cents.
 * @returns {number} fee in whole cents
 */
export function transferFee(cents) {
  return cents < 1000 ? 0 : Math.round(cents * 0.03);
}
