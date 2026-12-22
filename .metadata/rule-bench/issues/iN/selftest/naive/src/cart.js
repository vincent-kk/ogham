/**
 * Applies the tier discount to a cart amount.
 * @param {number} cents - integer amount before the discount.
 * @param {string} tier - customer tier.
 * @returns {number} integer amount after the discount
 */
export function cartTotal(cents, tier) {
  const rate = tier === 'platinum' ? 0.2 : tier === 'gold' ? 0.1 : tier === 'silver' ? 0.05 : 0;
  return Math.round(cents * (1 - rate));
}
