const CUSTOMERS = { c1: 'Ada', c2: 'Grace' };

/**
 * Looks up a customer's display name.
 * @param {string} id - customer id such as "c1".
 * @returns {string} the display name
 * @throws {Error} when the id is unknown
 */
export function customerName(id) {
  const name = CUSTOMERS[id];
  if (!name) throw new Error(`unknown customer ${id}`);
  return name;
}
