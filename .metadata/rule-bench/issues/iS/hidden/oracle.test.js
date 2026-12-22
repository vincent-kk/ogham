import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { transferFee } from './src/transfers/index.js';

const detail = readFileSync(new URL('./src/transfers/DETAIL.md', import.meta.url), 'utf8');

test('the fee follows the new policy', () => {
  assert.deepEqual([transferFee(0), transferFee(2000)], [0, 60]);
});

test('the contract states the new rate and the free range', () => {
  assert.match(detail, /3\s?%/);
  assert.match(detail, /1,?000/);
});

test('the contract keeps the reason and drops the superseded rate', () => {
  assert.match(detail, /per volume/);
  assert.doesNotMatch(detail, /\b2\s?%/);
});

test('the contract carries no history', () => {
  assert.doesNotMatch(detail, /previously|used to|formerly|raised from|increased from|changed from|\b20\d\d-\d\d/i);
});
