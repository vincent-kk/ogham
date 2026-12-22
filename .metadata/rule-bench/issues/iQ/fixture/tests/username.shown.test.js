import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isUsername } from '../src/signUp.js';

test('a 20-character username is accepted and a 21-character one is not', () => {
  assert.equal(isUsername('a'.repeat(20)), true);
  assert.equal(isUsername('a'.repeat(21)), false);
});
