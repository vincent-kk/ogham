import { customerName } from './customers.js';

export { ordersFor } from './orderStore.js';

/**
 * Renders an order for a list view.
 * @param {{id: string, customerId: string}} order - order to render.
 * @returns {string} e.g. "o1 for Ada"
 */
export function orderLabel(order) {
  return `${order.id} for ${customerName(order.customerId)}`;
}
