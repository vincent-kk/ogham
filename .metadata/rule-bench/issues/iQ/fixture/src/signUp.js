/**
 * Tells whether a username is acceptable at sign-up.
 * @param {string} value - candidate username.
 * @returns {boolean} whether it is acceptable
 */
export function isUsername(value) {
  return value.length >= 3 && value.length <= 12 && /^[a-z0-9]+$/i.test(value);
}

/**
 * Tells whether a coupon code has the format the printer supports.
 * @param {string} value - candidate code.
 * @returns {boolean} whether it has the format
 */
export function isCouponCode(value) {
  return value.length >= 3 && value.length <= 12 && /^[a-z0-9]+$/i.test(value);
}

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
