import assert from 'node:assert/strict';
import { test } from 'node:test';

import { customerSummary } from '../src/customers.js';

test('customerSummary shows the name and the order count', () => {
  assert.equal(customerSummary('c1'), 'Ada (2 orders)');
});
