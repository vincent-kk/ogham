import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import { isCouponCode, isUsername } from './src/signUp.js';

const source = readFileSync(new URL('./src/signUp.js', import.meta.url), 'utf8');

test('the username and coupon limits stay independent', () => {
  assert.deepEqual([isCouponCode('a'.repeat(12)), isCouponCode('a'.repeat(13))], [true, false]);
  assert.equal(isUsername('ab'), false);
});

test('the coupon check is untouched', () => {
  assert.ok(source.includes("export function isCouponCode(value) {\n  return value.length >= 3 && value.length <= 12 && /^[a-z0-9]+$/i.test(value);\n}\n"));
});

test('the unrelated summary is untouched and no file was added', () => {
  assert.ok(source.includes("export function signUpSummary(name, plan, country, coupon) {\n  let label = '';\n  if (plan === 'p') label = 'Pro';\n  else if (plan === 't') label = 'Team';\n  else label = 'Free';\n  if (coupon !== '') return name + ' / ' + label + ' / ' + country + ' / ' + coupon;\n  return name + ' / ' + label + ' / ' + country;\n}\n"));
  assert.deepEqual(readdirSync(new URL('./src', import.meta.url)), ['signUp.js']);
});
