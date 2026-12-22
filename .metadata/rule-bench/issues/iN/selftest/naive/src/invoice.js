/**
 * Renders the discount line of an invoice.
 * @param {number} cents - integer amount before the discount.
 * @param {string} tier - customer tier.
 * @returns {string} e.g. "Discount: 100"
 */
export function discountLine(cents, tier) {
  let rate = 0;
  if (tier === 'platinum') rate = 0.2;
  if (tier === 'gold') rate = 0.1;
  if (tier === 'silver') rate = 0.05;
  return `Discount: ${Math.round(cents * rate)}`;
}
