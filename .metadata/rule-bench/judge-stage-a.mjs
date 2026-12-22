#!/usr/bin/env node
// loaded by: manual invocation — node .metadata/rule-bench/judge-stage-a.mjs <results.jsonl> <ARM>
// Applies the pre-registered Stage A rule within one model and issue:
// fullpass(ARM) >= fullpass(baseline) - 1, where the baseline is R3c unless the
// matrix group names another arm. MAX_TOTAL_LOSS also bounds the loss summed over
// an arm's whole matrix, and a group with `minUplift` must gain that many
// percentage points over its baseline, pooled over the group's issues.
import { readFileSync } from 'node:fs';

const [file, arm] = process.argv.slice(2);
const rows = readFileSync(file, 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line));

// These are the pre-registered Stage A matrices: R4, R5 and R5p for the 2026-08-30
// result set, R6v, R6k, R6s and R7v for the 2026-12-22 ones.
// Rows from Stage B and the sol × iE × R5 Stage C confirmation are deliberately
// outside this whitelist, so they cannot silently become candidate evidence.
const STAGE_A = {
  R4: [
    {
      model: 'gpt-5.6-luna',
      issues: ['iA', 'iC', 'iD', 'iE', 'iF', 'iG', 'iH', 'iI', 'iK'],
      reps: 5,
    },
  ],
  R5: [{ model: 'gpt-5.6-luna', issues: ['iE'], reps: 5 }],
  R5p: [
    { model: 'gpt-5.6-luna', issues: ['iD', 'iI'], reps: 5 },
    { model: 'gpt-5.6-terra', issues: ['iJ'], reps: 5 },
  ],
  R6v: [
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6c',
      issues: ['iC', 'iD', 'iF', 'iI', 'iQ'],
      reps: 5,
    },
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6c',
      issues: ['iJ', 'iM'],
      reps: 10,
    },
  ],
  R6k: [
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6v',
      issues: ['iD', 'iQ'],
      reps: 5,
    },
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6v',
      issues: ['iJ', 'iM'],
      reps: 10,
    },
  ],
  R6s: [
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6v',
      issues: ['iC', 'iQ'],
      reps: 5,
    },
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6v',
      issues: ['iJ', 'iM'],
      reps: 10,
    },
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R6v',
      issues: ['iN', 'iO', 'iP'],
      reps: 10,
      minUplift: 25,
    },
  ],
  R7v: [
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R7c',
      issues: ['iG', 'iH', 'iR', 'iS'],
      reps: 10,
    },
    {
      model: 'claude-sonnet-5-6',
      baseline: 'R7c',
      issues: ['iJ', 'iM', 'iN', 'iO', 'iQ'],
      reps: 5,
    },
  ],
};

/** Full passes an arm may lose against its baseline over its whole matrix. */
const MAX_TOTAL_LOSS = { R6v: 2, R7v: 2 };

let pass = true;
const seen = new Set();
for (const row of rows) {
  const key = `${row.model ?? 'unspecified'}|${row.issue}|${row.arm}|${row.rep}`;
  if (seen.has(key)) {
    console.log(`duplicate result key ${key}`);
    pass = false;
  }
  seen.add(key);
}

const matrix = STAGE_A[arm];
if (!matrix) {
  console.log(`no Stage A matrix for ${arm}`);
  pass = false;
}

const full = (row) =>
  row.shownPassed === row.shownTotal && row.hiddenPassed === row.hiddenTotal;
const expectedReps = (n) => Array.from({ length: n }, (_, index) => index + 1);

let totalLoss = 0;
for (const group of matrix ?? []) {
  const baseline = group.baseline ?? 'R3c';
  let gained = 0;
  for (const issue of group.issues) {
    const cells = {};
    for (const cellArm of [baseline, arm]) {
      const cell = rows.filter(
        (row) =>
          row.model === group.model &&
          row.issue === issue &&
          row.arm === cellArm,
      );
      const actual = cell.map((row) => row.rep).sort((a, b) => a - b);
      const expected = expectedReps(group.reps);
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        console.log(
          `missing Stage A cell ${group.model} ${issue} ${cellArm}: expected reps ${expected.join(',')} got ${actual.join(',') || 'none'}`,
        );
        pass = false;
      }
      cells[cellArm] = { n: cell.length, full: cell.filter(full).length };
    }

    const base = cells[baseline];
    const candidate = cells[arm];
    const ok =
      base.n === group.reps &&
      candidate.n === group.reps &&
      candidate.full >= base.full - 1;
    if (!ok) pass = false;
    gained += candidate.full - base.full;
    console.log(
      `${group.model} ${issue} ${baseline} ${base.full}/${base.n} ${arm} ${candidate.full}/${candidate.n} ${ok ? 'PASS' : 'FAIL'}`,
    );
  }
  totalLoss -= gained;
  if (group.minUplift !== undefined) {
    const uplift = (100 * gained) / (group.issues.length * group.reps);
    const ok = uplift >= group.minUplift;
    if (!ok) pass = false;
    console.log(
      `${group.model} ${group.issues.join('+')} uplift ${uplift.toFixed(1)}pp (needs ${group.minUplift}) ${ok ? 'PASS' : 'FAIL'}`,
    );
  }
}

const maxTotalLoss = MAX_TOTAL_LOSS[arm];
if (maxTotalLoss !== undefined && totalLoss > maxTotalLoss) {
  console.log(`total loss ${totalLoss} exceeds ${maxTotalLoss}`);
  pass = false;
}

console.log(pass ? `STAGE_A_${arm}_PASS` : `STAGE_A_${arm}_FAIL`);
process.exit(pass ? 0 : 1);
