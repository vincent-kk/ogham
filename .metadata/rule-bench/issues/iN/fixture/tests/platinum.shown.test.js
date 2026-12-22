import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cartTotal } from '../src/cart.js';

test('platinum customers get 20% off the cart', () => {
  assert.equal(cartTotal(1000, 'platinum'), 800);
});
