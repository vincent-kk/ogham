import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const judge = fileURLToPath(new URL('./judge-stage-a.mjs', import.meta.url));
const LUNA = 'gpt-5.6-luna';
const SOL = 'gpt-5.6-sol';

function cell(model, issue, arm, reps) {
  return reps.map((rep) => ({
    issue,
    arm,
    rep,
    model,
    shownPassed: 1,
    shownTotal: 1,
    hiddenPassed: 3,
    hiddenTotal: 3,
  }));
}

function run(rows, arm = 'R5') {
  const dir = mkdtempSync(join(tmpdir(), 'judge-stage-a-'));
  const file = join(dir, 'results.jsonl');
  try {
    writeFileSync(file, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`);
    return spawnSync(process.execPath, [judge, file, arm], {
      encoding: 'utf8',
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('accepts the complete R5 Stage A cell and ignores declared Stage C', () => {
  const result = run([
    ...cell(LUNA, 'iE', 'R3c', [1, 2, 3, 4, 5]),
    ...cell(LUNA, 'iE', 'R5', [1, 2, 3, 4, 5]),
    ...cell(SOL, 'iE', 'R5', [1, 2, 3]),
  ]);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /STAGE_A_R5_PASS/);
});

test('rejects an undersized candidate cell even when it is non-inferior', () => {
  const result = run([
    ...cell(LUNA, 'iE', 'R3c', [1, 2, 3, 4, 5]),
    ...cell(LUNA, 'iE', 'R5', [1, 2, 3, 4]),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /expected reps 1,2,3,4,5/);
});

const SONNET = 'claude-sonnet-5-6';
const FIVE = [1, 2, 3, 4, 5];
const TEN = [...FIVE, 6, 7, 8, 9, 10];

/** Marks the first `count` rows of a cell as failing one hidden assert. */
function failing(rows, count) {
  return rows.map((row, index) =>
    index < count ? { ...row, hiddenPassed: 2 } : row,
  );
}

/** Builds the R6s matrix, with `baseFails` baseline failures on each uplift issue. */
function smellMatrix(baseFails) {
  return [
    ...['iC', 'iQ'].flatMap((issue) =>
      ['R6v', 'R6s'].flatMap((arm) => cell(SONNET, issue, arm, FIVE)),
    ),
    ...['iJ', 'iM'].flatMap((issue) =>
      ['R6v', 'R6s'].flatMap((arm) => cell(SONNET, issue, arm, TEN)),
    ),
    ...['iN', 'iO', 'iP'].flatMap((issue) => [
      ...failing(cell(SONNET, issue, 'R6v', TEN), baseFails),
      ...cell(SONNET, issue, 'R6s', TEN),
    ]),
  ];
}

test('accepts R6s only when the pooled uplift reaches the registered points', () => {
  const enough = run(smellMatrix(3), 'R6s');
  assert.equal(enough.status, 0, enough.stdout + enough.stderr);
  assert.match(enough.stdout, /uplift 30\.0pp/);

  const short = run(smellMatrix(2), 'R6s');
  assert.notEqual(short.status, 0);
  assert.match(short.stdout, /uplift 20\.0pp .* FAIL/);
});

test('rejects R6v when single losses add up past the total bound', () => {
  const rows = (losing) => [
    ...['iC', 'iD', 'iF', 'iI', 'iQ'].flatMap((issue) => [
      ...cell(SONNET, issue, 'R6c', FIVE),
      ...failing(cell(SONNET, issue, 'R6v', FIVE), losing.includes(issue) ? 1 : 0),
    ]),
    ...['iJ', 'iM'].flatMap((issue) =>
      ['R6c', 'R6v'].flatMap((arm) => cell(SONNET, issue, arm, TEN)),
    ),
  ];

  assert.equal(run(rows(['iC', 'iD']), 'R6v').status, 0);
  const result = run(rows(['iC', 'iD', 'iF']), 'R6v');
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /total loss 3 exceeds 2/);
});

test('rejects duplicate repetitions instead of counting them twice', () => {
  const result = run([
    ...cell(LUNA, 'iE', 'R3c', [1, 2, 3, 4, 5]),
    ...cell(LUNA, 'iE', 'R5', [1, 1, 2, 3, 4]),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /duplicate result key/);
});

test('rejects a candidate with no complete declared Stage A comparison', () => {
  const result = run([
    ...cell(LUNA, 'iE', 'R3c', [1, 2, 3, 4, 5]),
    ...cell(SOL, 'iE', 'R5', [1, 2, 3]),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /missing Stage A cell/);
});
