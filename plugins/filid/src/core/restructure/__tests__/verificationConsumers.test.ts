// filid:contract AC-restructure-plan-relocation
import { describe, expect, it } from 'vitest';

import { ANALYSIS_CERTAINTIES } from '../../../constants/analysisCertainties.js';
import { NODE_TYPES } from '../../../constants/nodeTypes.js';
import { RESTRUCTURE_DECISION_REASONS } from '../../../constants/restructure.js';
import { ALL_SNAPSHOT_AXES } from '../../../constants/snapshotAxes.js';
import type {
  DependencyEvidence,
  ProjectSnapshot,
} from '../../../types/fractal.js';
import { buildFractalTree } from '../../tree/fractalTree/index.js';
import type { NodeEntry } from '../../tree/fractalTree/index.js';
import { createRestructurePlan } from '../planner/createRestructurePlan.js';

const PATHS = {
  ROOT: '/filid-fixture-root',
  GIT: '/filid-fixture-root/git',
  GIT_USE: '/filid-fixture-root/git/use.ts',
  PLATFORM: '/filid-fixture-root/platform',
  PLATFORM_TESTS: '/filid-fixture-root/platform/__tests__',
  PLATFORM_TEST: '/filid-fixture-root/platform/__tests__/unit.test.ts',
  UNITS: '/filid-fixture-root/units',
  UNIT: '/filid-fixture-root/units/unit.ts',
} as const;

function fractal(path: string, name: string, peerFiles: string[]): NodeEntry {
  return {
    path,
    name,
    type: NODE_TYPES.FRACTAL,
    hasIntentMd: true,
    hasDetailMd: true,
    peerFiles,
  };
}

function organ(path: string, name: string, peerFiles: string[]): NodeEntry {
  return {
    path,
    name,
    type: NODE_TYPES.ORGAN,
    hasIntentMd: false,
    hasDetailMd: false,
    peerFiles,
  };
}

function importOfUnit(sourceFile: string): DependencyEvidence {
  return {
    sourceFile,
    rawSpecifier: '../units/unit.js',
    resolvedPath: PATHS.UNIT,
  };
}

/** A project whose unit is imported by `importers`; those flagged `verification` are listed in `verificationPaths`. */
function snapshotWith(
  importers: Array<{ file: string; verification: boolean }>,
): ProjectSnapshot {
  return {
    schemaVersion: 1,
    projectRoot: PATHS.ROOT,
    outputLanguage: 'Korean',
    snapshotHash: 'verification-consumers-fixture',
    tree: buildFractalTree([
      fractal(PATHS.ROOT, 'root', ['index.ts']),
      fractal(PATHS.GIT, 'git', ['index.ts', 'use.ts']),
      fractal(PATHS.PLATFORM, 'platform', ['index.ts']),
      organ(PATHS.PLATFORM_TESTS, '__tests__', ['unit.test.ts']),
      organ(PATHS.UNITS, 'units', ['unit.ts']),
    ]),
    dependencyGraph: {
      nodePaths: [PATHS.ROOT, PATHS.GIT, PATHS.PLATFORM],
      edges: [
        {
          fromFractalPath: PATHS.ROOT,
          toFractalPath: PATHS.ROOT,
          evidence: importers.map(({ file }) => importOfUnit(file)),
        },
      ],
      cycles: [],
      unknownFiles: [],
      certainty: ANALYSIS_CERTAINTIES.EXACT,
    },
    adapterIds: ['fixture-adapter'],
    verificationPaths: importers
      .filter(({ verification }) => verification)
      .map(({ file }) => file),
    verification: {
      files: [],
      violations: [],
      certainty: ANALYSIS_CERTAINTIES.EXACT,
    },
    legacyCriteriaLedger: null,
    diagnostics: [],
    normalizedFacts: [],
    filesOutsideFactsScope: 0,
    collectedAxes: ALL_SNAPSHOT_AXES,
    createdAt: '2026-09-19T00:00:00.000Z',
  };
}

function planUnit(snapshot: ProjectSnapshot) {
  const plan = createRestructurePlan(snapshot, {
    path: PATHS.ROOT,
    requests: [
      {
        sourcePath: PATHS.UNIT,
        contractIntent: 'internal',
        organNameHint: 'ops',
      },
    ],
  });
  return plan;
}

describe('restructure derives consumers from product code only', () => {
  it('places the unit at the product consumers fractal and still rewrites the verification import', () => {
    const instruction = planUnit(
      snapshotWith([
        { file: PATHS.GIT_USE, verification: false },
        { file: PATHS.PLATFORM_TEST, verification: true },
      ]),
    ).moves[0];
    expect(instruction.consumerPaths).toEqual([PATHS.GIT_USE]);
    expect(instruction.lowestCommonFractalPath).toBe(PATHS.GIT);
    expect(
      instruction.affectedImports.map(({ consumerPath }) => consumerPath),
    ).toContain(PATHS.PLATFORM_TEST);
  });

  it('asks for a consumer owner and does not recommend deletion when only verification files use the unit', () => {
    const instruction = planUnit(
      snapshotWith([{ file: PATHS.PLATFORM_TEST, verification: true }]),
    ).unresolved[0];
    const decision = instruction.decisions.find(
      ({ reason }) =>
        reason === RESTRUCTURE_DECISION_REASONS.CONSUMER_OWNER_REQUIRED,
    );
    expect(instruction.decisionReasons).toContain(
      RESTRUCTURE_DECISION_REASONS.CONSUMER_OWNER_REQUIRED,
    );
    expect(decision?.message).toContain(PATHS.PLATFORM_TEST);
    expect(decision?.nextAction).toContain('Do not delete');
  });
});
