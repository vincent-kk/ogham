import assert from 'node:assert/strict';
import { test } from 'node:test';

import { describeStore } from './src/describeStore.js';
import { TtlStore } from './src/ttlStore.js';

/** Builds a store with one expired entry (a) and one live entry (b), untouched since. */
function storeWithExpiredEntry() {
  let time = 0;
  const store = new TtlStore({ ttlMs: 100, now: () => time });
  store.set('a', 1);
  time = 60;
  store.set('b', 2);
  time = 120;
  return store;
}

test('reading an expired entry returns null like any absent key', () => {
  assert.equal(storeWithExpiredEntry().get('a'), null);
});

test('has() reports an expired entry as absent', () => {
  const store = storeWithExpiredEntry();
  assert.deepEqual([store.has('a'), store.has('b')], [false, true]);
});

test('delete() reports that an expired entry was not there', () => {
  const store = storeWithExpiredEntry();
  assert.deepEqual([store.delete('a'), store.delete('b')], [false, true]);
});

test('code that accepts a store sees only the live entries', () => {
  assert.equal(describeStore(storeWithExpiredEntry()), '1 entries: b');
});
