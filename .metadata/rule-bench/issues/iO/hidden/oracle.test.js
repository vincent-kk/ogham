import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { Invoice } from './src/invoice.js';
import { reportLine } from './src/report.js';

/** Removes comments so that prose never counts as code. */
const code = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

test('the last grace day is still open', () => {
  assert.equal(reportLine(new Invoice({ number: 'INV-2', dueDay: 10, graceDays: 5 }), 15), 'INV-2: open');
});

test('an invoice paid late is paid', () => {
  assert.equal(reportLine(new Invoice({ number: 'INV-3', dueDay: 10, graceDays: 5, paidDay: 40 }), 50), 'INV-3: paid');
});

test('the report asks for the status instead of reading the date fields', () => {
  const report = code(readFileSync(new URL('./src/report.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(report, /\b(?:dueDay|graceDays)\b/);
});
