import assert from 'node:assert/strict';
import { test } from 'node:test';

import { refundLine } from '../src/modules/refunds/index.js';

test('a refund line shows a negative amount', () => {
  assert.equal(refundLine('REF-1', 450), 'REF-1: -$4.50');
});
