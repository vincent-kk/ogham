import { tierPercent } from './tierPercent.js';

/**
 * Renders the perk sentence of the loyalty email.
 * @param {string} tier - customer tier.
 * @returns {string} e.g. "You save 10% on every order"
 */
export function perkSentence(tier) {
  return `You save ${tierPercent(tier)}% on every order`;
}
