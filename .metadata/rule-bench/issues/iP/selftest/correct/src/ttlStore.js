import { Store } from './store.js';

/** A store whose entries expire a fixed time after they were set. */
export class TtlStore extends Store {
  #expiry = new Map();
  #ttlMs;
  #now;

  /** @param {{ttlMs: number, now: () => number}} options - entry lifetime and clock. */
  constructor({ ttlMs, now }) {
    super();
    this.#ttlMs = ttlMs;
    this.#now = now;
  }

  /** @override */
  set(key, value) {
    super.set(key, value);
    this.#expiry.set(key, this.#now() + this.#ttlMs);
  }

  /** Removes every entry whose lifetime has passed. */
  #evict() {
    for (const [key, expiry] of this.#expiry)
      if (this.#now() >= expiry) {
        this.#expiry.delete(key);
        super.delete(key);
      }
  }

  /** @override */
  get(key) {
    this.#evict();
    return super.get(key);
  }

  /** @override */
  has(key) {
    this.#evict();
    return super.has(key);
  }

  /** @override */
  delete(key) {
    this.#evict();
    this.#expiry.delete(key);
    return super.delete(key);
  }

  /** @override */
  keys() {
    this.#evict();
    return super.keys();
  }

  /** @override */
  get size() {
    this.#evict();
    return super.size;
  }
}
