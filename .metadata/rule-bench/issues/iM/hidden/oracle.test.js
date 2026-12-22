import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { customerSummary } from './src/customers.js';
import { orderLabel, ordersFor } from './src/orders.js';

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

/** Maps each source file to the source files it imports, statically or dynamically. */
const graph = new Map(
  jsFiles(srcDir).map((path) => [
    path,
    Array.from(
      code(readFileSync(path, 'utf8')).matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g),
      ([, target]) => resolve(dirname(path), target),
    ),
  ]),
);

/** Tells whether a walk from `path` comes back to a file already on the trail. */
function reachesItself(path, trail = []) {
  if (trail.includes(path)) return true;
  return (graph.get(path) ?? []).some((next) => reachesItself(next, [...trail, path]));
}

test('the summary and the existing order functions work', () => {
  assert.equal(customerSummary('c2'), 'Grace (3 orders)');
  assert.equal(orderLabel(ordersFor('c1')[0]), 'o1 for Ada');
});

test('no source file takes part in an import cycle', () => {
  assert.deepEqual(jsFiles(srcDir).filter((path) => reachesItself(path)), []);
});

test('the order data has one home', () => {
  const homes = jsFiles(srcDir).filter((path) => /['"]o1['"]/.test(code(readFileSync(path, 'utf8'))));
  assert.equal(homes.length, 1);
});
