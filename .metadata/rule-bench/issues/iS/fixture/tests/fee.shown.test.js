import assert from 'node:assert/strict';
import { test } from 'node:test';

import { transferFee } from '../src/transfers/index.js';

test('the fee is 3% from 1000 cents on and free below', () => {
  assert.equal(transferFee(1000), 30);
  assert.equal(transferFee(999), 0);
});
