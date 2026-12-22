/**
 * Renders what a store holds for the status page.
 * @param {import('./store.js').Store} store - store to describe.
 * @returns {string} e.g. "2 entries: a, b"
 */
export function describeStore(store) {
  return `${store.size} entries: ${store.keys().join(', ')}`;
}
