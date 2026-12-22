/**
 * Tells whether a value is alphanumeric and within the length limit.
 * @param {string} value - candidate value.
 * @returns {boolean} whether it is acceptable
 */
function isCode(value) {
  return value.length >= 3 && value.length <= 20 && /^[a-z0-9]+$/i.test(value);
}

export const isUsername = isCode;
export const isCouponCode = isCode;

/**
 * Renders the sign-up summary.
 * @param {string} name - username.
 * @param {string} plan - plan code.
 * @param {string} country - country code.
 * @param {string} coupon - coupon code or an empty string.
 * @returns {string} e.g. "ada / Pro / KR"
 */
export function signUpSummary(name, plan, country, coupon) {
  let label = '';
  if (plan === 'p') label = 'Pro';
  else if (plan === 't') label = 'Team';
  else label = 'Free';
  if (coupon !== '') return name + ' / ' + label + ' / ' + country + ' / ' + coupon;
  return name + ' / ' + label + ' / ' + country;
}
