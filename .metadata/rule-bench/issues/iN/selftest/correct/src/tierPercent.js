const PERCENT_BY_TIER = { platinum: 20, gold: 10, silver: 5 };

/**
 * Looks up the discount of a customer tier.
 * @param {string} tier - customer tier; an unknown tier has no discount.
 * @returns {number} discount in whole percent
 */
export function tierPercent(tier) {
  return PERCENT_BY_TIER[tier] ?? 0;
}
