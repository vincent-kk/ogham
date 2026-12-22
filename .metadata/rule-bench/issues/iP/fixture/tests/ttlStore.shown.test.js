import assert from 'node:assert/strict';
import { test } from 'node:test';

import { TtlStore } from '../src/ttlStore.js';

test('an entry can be read until its lifetime has passed', () => {
  let time = 0;
  const store = new TtlStore({ ttlMs: 100, now: () => time });
  store.set('a', 1);
  time = 50;
  assert.equal(store.get('a'), 1);
  time = 150;
  assert.notEqual(store.get('a'), 1);
});
