import { tierPercent } from './tierPercent.js';

/**
 * Applies the tier discount to a cart amount.
 * @param {number} cents - integer amount before the discount.
 * @param {string} tier - customer tier.
 * @returns {number} integer amount after the discount
 */
export function cartTotal(cents, tier) {
  return Math.round((cents * (100 - tierPercent(tier))) / 100);
}
