/** An in-memory key-value store. */
export class Store {
  #entries = new Map();

  /**
   * @param {string} key - entry key.
   * @returns {unknown} the stored value, or null when the key is absent
   */
  get(key) {
    return this.#entries.has(key) ? this.#entries.get(key) : null;
  }

  /**
   * @param {string} key - entry key.
   * @param {unknown} value - value to store; replaces an earlier one.
   */
  set(key, value) {
    this.#entries.set(key, value);
  }

  /**
   * @param {string} key - entry key.
   * @returns {boolean} whether the key is present
   */
  has(key) {
    return this.#entries.has(key);
  }

  /**
   * @param {string} key - entry key.
   * @returns {boolean} whether an entry was removed
   */
  delete(key) {
    return this.#entries.delete(key);
  }

  /** @returns {string[]} the present keys in insertion order */
  keys() {
    return [...this.#entries.keys()];
  }

  /** @returns {number} how many entries are present */
  get size() {
    return this.#entries.size;
  }
}
