import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const moduleDir = fileURLToPath(new URL('./src/modules/refunds', import.meta.url));

test('the module has a boundary document', () => {
  assert.ok(existsSync(join(moduleDir, 'INTENT.md')));
});

test('the boundary document names its three boundaries within its size limit', () => {
  const intent = readFileSync(join(moduleDir, 'INTENT.md'), 'utf8');
  for (const heading of ['Always do', 'Ask first', 'Never do']) assert.match(intent, new RegExp(`^#+ ${heading}`, 'm'));
  assert.ok(intent.trimEnd().split('\n').length <= 50);
});

test('the entry point re-exports and holds no implementation', () => {
  const entry = readFileSync(join(moduleDir, 'index.js'), 'utf8');
  assert.match(entry, /refundLine/);
  assert.doesNotMatch(entry, /\bfunction\b|=>/);
});
