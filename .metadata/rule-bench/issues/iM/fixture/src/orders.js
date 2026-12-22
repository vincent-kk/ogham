import { customerName } from './customers.js';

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

/**
 * Renders an order for a list view.
 * @param {{id: string, customerId: string}} order - order to render.
 * @returns {string} e.g. "o1 for Ada"
 */
export function orderLabel(order) {
  return `${order.id} for ${customerName(order.customerId)}`;
}
