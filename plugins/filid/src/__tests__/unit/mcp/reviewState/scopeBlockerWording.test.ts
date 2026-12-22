import { describe, expect, it } from 'vitest';

import { collectScopeBlockers } from '../../../../mcp/tools/reviewState/verdict/blockers/utils/collectScopeBlockers.js';

import { createVerdictFoldFixture } from './helpers/createVerdictFoldFixture.js';

function blockerFor(code: string) {
  const { evidence } = createVerdictFoldFixture();
  evidence.evidenceComplete = false;
  evidence.diagnostics = [
    {
      code,
      message: `Diagnostic ${code}`,
      nextAction: 'Resolve it.',
      path: 'src/value.ts',
      causeId: `cause:${code}`,
      specifier: '../data.json',
      affects: ['dependencies', 'boundaries'],
    },
  ];
  const resolution = collectScopeBlockers(evidence)[0]?.resolution;
  if (!resolution) throw new Error(`no scope blocker resolution for ${code}`);
  return resolution;
}

describe('scope blocker wording by diagnostic code', () => {
  it('asks the generic question for a stored unowned-local-dependency', () => {
    const resolution = blockerFor('unowned-local-dependency');
    expect(resolution.question).toBe(
      'Can unowned-local-dependency be evaluated conclusively?',
    );
    expect(resolution.nextAction).not.toContain(
      'Restore the intended import target',
    );
  });

  it('keeps the import-recovery wording for unresolved-local-dependency', () => {
    const resolution = blockerFor('unresolved-local-dependency');
    expect(resolution.question).toBe(
      'Can src/value.ts resolve ../data.json?',
    );
    expect(resolution.nextAction).toContain(
      'Restore the intended import target ../data.json',
    );
  });
});
