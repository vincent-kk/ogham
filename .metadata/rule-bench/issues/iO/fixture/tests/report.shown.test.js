import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Invoice } from '../src/invoice.js';
import { reportLine } from '../src/report.js';

test('an unpaid invoice past its grace days is overdue', () => {
  const invoice = new Invoice({ number: 'INV-1', dueDay: 10, graceDays: 5 });
  assert.equal(reportLine(invoice, 16), 'INV-1: overdue');
});
