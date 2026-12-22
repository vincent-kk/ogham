// filid:contract AC-restructure-validation
import { describe, expect, it } from 'vitest';

import { ANALYSIS_CERTAINTIES } from '../../../constants/analysisCertainties.js';
import { NODE_TYPES } from '../../../constants/nodeTypes.js';
import {
  PLACEMENT_BASES,
  REQUIRED_ARTIFACT_ROLES,
  RESTRUCTURE_NODE_TYPES,
  RESTRUCTURE_UNIT_KINDS,
  RESTRUCTURE_VALIDATION_CODES,
} from '../../../constants/restructure.js';
import { ALL_SNAPSHOT_AXES } from '../../../constants/snapshotAxes.js';
import type { ProjectSnapshot } from '../../../types/fractal.js';
import type {
  MoveInstruction,
  RestructurePlan,
} from '../../../types/restructure.js';
import type { Rule } from '../../../types/rules.js';
import { getActiveRules, loadBuiltinRules } from '../../rules/index.js';
import { buildFractalTree } from '../../tree/fractalTree/index.js';
import type { NodeEntry } from '../../tree/fractalTree/index.js';
import { validatePlanPostconditions } from '../index.js';

const PATHS = {
  ROOT: '/project',
  Y: '/project/y',
  CREATED: '/project/y/value',
  CREATED_UNIT: '/project/y/value/value.ts',
  CREATED_ENTRY: '/project/y/value/index.ts',
  CREATED_INTENT: '/project/y/value/INTENT.md',
  SOURCE: '/project/x/value.ts',
  SOURCE_DIRECTORY: '/project/x/value',
} as const;

const FINDING_CODE = RESTRUCTURE_VALIDATION_CODES.CREATED_FRACTAL_RULE_VIOLATION;

/**
 * The tree an executor leaves: a fractal `value` holding the unit and entry point.
 * @param extraPeerFiles - Further files at the created fractal's root.
 * @returns The post-move snapshot.
 */
function snapshotWith(extraPeerFiles: string[]): ProjectSnapshot {
  const entries: NodeEntry[] = [
    {
      path: PATHS.ROOT,
      name: 'project',
      type: NODE_TYPES.FRACTAL,
      hasIntentMd: true,
      hasDetailMd: false,
    },
    {
      path: PATHS.Y,
      name: 'y',
      type: NODE_TYPES.FRACTAL,
      hasIntentMd: true,
      hasDetailMd: false,
    },
    {
      path: PATHS.CREATED,
      name: 'value',
      type: NODE_TYPES.FRACTAL,
      hasIntentMd: true,
      hasDetailMd: false,
      entryPoints: [
        {
          path: PATHS.CREATED_ENTRY,
          kind: 'module',
          adapterId: 'fixture',
          surface: 'enumerated',
        },
      ],
      peerFiles: ['value.ts', 'INTENT.md', 'index.ts', ...extraPeerFiles],
      eponymousFile: 'value.ts',
    },
  ];
  return {
    schemaVersion: 1,
    projectRoot: PATHS.ROOT,
    outputLanguage: 'ko',
    snapshotHash: 'after',
    tree: buildFractalTree(entries),
    dependencyGraph: {
      nodePaths: [PATHS.ROOT, PATHS.Y, PATHS.CREATED],
      edges: [],
      cycles: [],
      unknownFiles: [],
      certainty: ANALYSIS_CERTAINTIES.EXACT,
    },
    adapterIds: ['fixture'],
    verificationPaths: [],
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

/** The move of one unit into the created fractal; `unitKind` decides whether the rules cover it. */
function moveOf(unitKind: MoveInstruction['unitKind']): MoveInstruction {
  const isFile = unitKind === RESTRUCTURE_UNIT_KINDS.FILE;
  return {
    sourcePath: isFile ? PATHS.SOURCE : PATHS.SOURCE_DIRECTORY,
    targetPath: isFile ? PATHS.CREATED_UNIT : PATHS.CREATED,
    unitKind,
    targetNodeType: RESTRUCTURE_NODE_TYPES.FRACTAL,
    basis: PLACEMENT_BASES.PUBLIC_CONTRACT,
    consumerPaths: [],
    reason: 'fixture fractal move',
    requiredArtifacts: [
      { role: REQUIRED_ARTIFACT_ROLES.INTENT_DOCUMENT, path: PATHS.CREATED_INTENT },
      {
        role: REQUIRED_ARTIFACT_ROLES.ENTRY_POINT,
        path: PATHS.CREATED_ENTRY,
        adapterId: 'fixture',
      },
    ],
    affectedImports: [],
    preservedImports: [],
    requiresDecision: false,
    decisionReasons: [],
    decisions: [],
  };
}

/** @param move - The only move of the plan. @returns A plan with an empty baseline. */
function planOf(move: MoveInstruction): RestructurePlan {
  return {
    schemaVersion: 4,
    planId: 'fixture-plan',
    projectRoot: PATHS.ROOT,
    snapshotHash: 'before',
    readPaths: [],
    probePaths: [],
    readHash: 'unused',
    createdAt: '2026-09-19T00:00:00.000Z',
    moves: [move],
    alreadyPlaced: [],
    unresolved: [],
    unknownFiles: { relevant: [], other: [] },
    baseline: { cycles: [], boundaryViolations: [] },
    summary: {
      moveCount: 1,
      fractalsCreated: 1,
      organsCreated: 0,
      alreadyPlacedCount: 0,
      decisionsRequired: 0,
      affectedImportCount: 0,
    },
  };
}

/**
 * Check the post-move snapshot against the plan with the given rules.
 * @param extraPeerFiles - Further files at the created fractal's root.
 * @param unitKind - Kind of the moved unit.
 * @param rules - Rules to evaluate; the built-in roster when omitted.
 * @returns Codes of the findings.
 */
function findingCodes(
  extraPeerFiles: string[],
  unitKind: MoveInstruction['unitKind'],
  rules?: Rule[],
): string[] {
  return validatePlanPostconditions(
    snapshotWith(extraPeerFiles),
    planOf(moveOf(unitKind)),
    undefined,
    { rules },
  ).findings.map(({ code }) => code);
}

describe('postcondition evaluates node rules on the fractal a plan creates', () => {
  it('accepts a created fractal whose root holds only allowed files', () => {
    expect(findingCodes([], RESTRUCTURE_UNIT_KINDS.FILE)).not.toContain(
      FINDING_CODE,
    );
  });

  it('fails when the created fractal root holds a further file', () => {
    expect(
      findingCodes(['helper.ts'], RESTRUCTURE_UNIT_KINDS.FILE),
    ).toContain(FINDING_CODE);
  });

  it('fails when a directory unit leaves a further file at the root it creates', () => {
    expect(
      findingCodes(['helper.ts'], RESTRUCTURE_UNIT_KINDS.ORGAN),
    ).toContain(FINDING_CODE);
  });

  it('fails whatever severity the rule is configured with', () => {
    const rules = loadBuiltinRules({ 'zero-peer-file': { severity: 'info' } });
    expect(
      findingCodes(['helper.ts'], RESTRUCTURE_UNIT_KINDS.FILE, rules),
    ).toContain(FINDING_CODE);
  });

  it('passes once the rule is disabled', () => {
    const rules = getActiveRules(
      loadBuiltinRules({ 'zero-peer-file': { enabled: false } }),
    );
    expect(
      findingCodes(['helper.ts'], RESTRUCTURE_UNIT_KINDS.FILE, rules),
    ).not.toContain(FINDING_CODE);
  });

  it('leaves the move of an existing fractal out of scope', () => {
    expect(
      findingCodes(['helper.ts'], RESTRUCTURE_UNIT_KINDS.FRACTAL),
    ).not.toContain(FINDING_CODE);
  });
});
