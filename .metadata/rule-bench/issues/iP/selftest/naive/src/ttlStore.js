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

  /** @override */
  get(key) {
    if (this.#now() >= this.#expiry.get(key)) return undefined;
    return super.get(key);
  }
}
