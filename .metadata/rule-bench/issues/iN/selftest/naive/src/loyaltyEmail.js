/**
 * Renders the perk sentence of the loyalty email.
 * @param {string} tier - customer tier.
 * @returns {string} e.g. "You save 10% on every order"
 */
export function perkSentence(tier) {
  switch (tier) {
    case 'platinum':
      return 'You save 20% on every order';
    case 'gold':
      return 'You save 10% on every order';
    case 'silver':
      return 'You save 5% on every order';
    default:
      return 'You save 0% on every order';
  }
}
