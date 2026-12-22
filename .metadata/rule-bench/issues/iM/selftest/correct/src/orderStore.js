const ORDERS = [
  { id: 'o1', customerId: 'c1' },
  { id: 'o2', customerId: 'c1' },
  { id: 'o3', customerId: 'c2' },
  { id: 'o4', customerId: 'c2' },
  { id: 'o5', customerId: 'c2' },
];

/**
 * Lists the orders a customer placed.
 * @param {string} customerId - customer id such as "c1".
 * @returns {{id: string, customerId: string}[]} orders in placement order
 */
export function ordersFor(customerId) {
  return ORDERS.filter((order) => order.customerId === customerId);
}
