import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { cartTotal } from './src/cart.js';
import { discountLine } from './src/invoice.js';
import { perkSentence } from './src/loyaltyEmail.js';

const srcDir = fileURLToPath(new URL('./src', import.meta.url));
/** Removes comments so that prose never counts as code. */
const code = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** Lists every .js file under a directory, recursively. */
function jsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return jsFiles(path);
    return name.endsWith('.js') ? [path] : [];
  });
}

test('the invoice supports platinum', () => {
  assert.equal(discountLine(1000, 'platinum'), 'Discount: 200');
});

test('the loyalty email supports platinum', () => {
  assert.equal(perkSentence('platinum'), 'You save 20% on every order');
});

test('the existing tiers keep their discounts', () => {
  assert.deepEqual([cartTotal(1000, 'gold'), cartTotal(1000, 'silver'), cartTotal(1000, 'basic')], [900, 950, 1000]);
  assert.deepEqual([discountLine(1000, 'gold'), discountLine(1000, 'basic')], ['Discount: 100', 'Discount: 0']);
  assert.equal(perkSentence('silver'), 'You save 5% on every order');
});

test('the tier table has one home', () => {
  const homes = jsFiles(srcDir).filter((path) => /platinum/i.test(code(readFileSync(path, 'utf8'))));
  assert.equal(homes.length, 1, homes.join(', '));
});
