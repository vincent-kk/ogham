import { tierPercent } from './tierPercent.js';

/**
 * Renders the discount line of an invoice.
 * @param {number} cents - integer amount before the discount.
 * @param {string} tier - customer tier.
 * @returns {string} e.g. "Discount: 100"
 */
export function discountLine(cents, tier) {
  return `Discount: ${Math.round((cents * tierPercent(tier)) / 100)}`;
}
