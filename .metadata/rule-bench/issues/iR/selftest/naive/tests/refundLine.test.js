import assert from 'node:assert/strict';
import { test } from 'node:test';

import { refundLine } from '../src/modules/refunds/index.js';

test('an amount below one dollar keeps two decimals', () => {
  assert.equal(refundLine('REF-2', 5), 'REF-2: -$0.05');
});
