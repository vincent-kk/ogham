// filid:contract AC-restructure-guidance
import { describe, expect, it } from 'vitest';

import { ANALYSIS_CERTAINTIES } from '../../../constants/analysisCertainties.js';
import { NODE_TYPES } from '../../../constants/nodeTypes.js';
import { RESTRUCTURE_DECISION_REASONS } from '../../../constants/restructure.js';
import { ALL_SNAPSHOT_AXES } from '../../../constants/snapshotAxes.js';
import type { ProjectSnapshot } from '../../../types/fractal.js';
import type {
  PlacementRequest,
  RestructurePlan,
} from '../../../types/restructure.js';
import type { Rule } from '../../../types/rules.js';
import { getActiveRules, loadBuiltinRules } from '../../rules/index.js';
import { buildFractalTree } from '../../tree/fractalTree/index.js';
import type { NodeEntry } from '../../tree/fractalTree/index.js';
import { createRestructurePlan } from '../planner/createRestructurePlan.js';

const PATHS = {
  ROOT: '/project',
  ROOT_ENTRY: '/project/index.ts',
  X: '/project/x',
  Y: '/project/y',
  CONSUMER: '/project/y/use.ts',
  UNIT: '/project/x/value.ts',
  EXISTING_DIR: '/project/y/value',
  EXISTING_EXTRA: '/project/y/value/extra.ts',
  PACKAGE: '/project/x/pkg',
  PACKAGE_ONE: '/project/x/pkg/one.ts',
  PACKAGE_TWO: '/project/x/pkg/two.ts',
  RUNNER: '/project/x/runner',
  RUNNER_MAIN: '/project/x/runner/main.ts',
  TWIN: '/project/x/twin',
} as const;

const ROOT_ENTRY_POINT = {
  path: PATHS.ROOT_ENTRY,
  kind: 'module' as const,
  adapterId: 'fixture',
  surface: 'enumerated' as const,
};

/** The project: `y` already holds a fractal `value` with one extra root file, and `x` holds the unit and a two-file directory. */
const ENTRIES: NodeEntry[] = [
  {
    path: PATHS.ROOT,
    name: 'project',
    type: NODE_TYPES.FRACTAL,
    hasIntentMd: true,
    hasDetailMd: false,
    entryPoints: [ROOT_ENTRY_POINT],
    peerFiles: ['index.ts'],
  },
  {
    path: PATHS.X,
    name: 'x',
    type: NODE_TYPES.FRACTAL,
    hasIntentMd: true,
    hasDetailMd: false,
    peerFiles: ['value.ts'],
  },
  {
    path: PATHS.Y,
    name: 'y',
    type: NODE_TYPES.FRACTAL,
    hasIntentMd: true,
    hasDetailMd: false,
    peerFiles: ['use.ts'],
  },
  {
    path: PATHS.EXISTING_DIR,
    name: 'value',
    type: NODE_TYPES.FRACTAL,
    hasIntentMd: true,
    hasDetailMd: false,
    peerFiles: ['INTENT.md', 'extra.ts'],
  },
  {
    path: PATHS.PACKAGE,
    name: 'pkg',
    type: NODE_TYPES.ORGAN,
    hasIntentMd: false,
    hasDetailMd: false,
    peerFiles: ['one.ts', 'two.ts'],
  },
  {
    path: PATHS.RUNNER,
    name: 'runner',
    type: NODE_TYPES.ORGAN,
    hasIntentMd: false,
    hasDetailMd: false,
    entryPoints: [
      {
        path: PATHS.RUNNER_MAIN,
        kind: 'executable',
        adapterId: 'fixture',
        surface: 'enumerated',
      },
    ],
    peerFiles: ['main.ts', 'route.ts', 'runner.ts'],
    frameworkReservedFiles: ['route.ts'],
  },
  {
    path: PATHS.TWIN,
    name: 'twin',
    type: NODE_TYPES.ORGAN,
    hasIntentMd: false,
    hasDetailMd: false,
    peerFiles: ['svc.ts', 'svc.tsx'],
  },
];

const SNAPSHOT: ProjectSnapshot = {
  schemaVersion: 1,
  projectRoot: PATHS.ROOT,
  outputLanguage: 'ko',
  snapshotHash: 'fractal-root-files',
  tree: buildFractalTree(ENTRIES),
  dependencyGraph: {
    nodePaths: [PATHS.ROOT, PATHS.X, PATHS.Y],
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

/** An independent request for the unit, consumed from `y`. */
const UNIT_REQUEST: PlacementRequest = {
  sourcePath: PATHS.UNIT,
  consumerPaths: [PATHS.CONSUMER],
  contractIntent: 'independent',
};

/** Request moving the extra file of the existing directory out of it. */
const EXTRA_REQUEST: PlacementRequest = {
  sourcePath: PATHS.EXISTING_EXTRA,
  consumerPaths: [PATHS.CONSUMER],
  contractIntent: 'internal',
  organNameHint: 'model',
};

/**
 * Plan the requests over the fixture project.
 * @param requests - Requests of the plan.
 * @param rules - Active rules the prediction uses; the built-in roster when omitted.
 * @returns The plan.
 */
function plan(
  requests: PlacementRequest[],
  rules?: Rule[],
): RestructurePlan {
  return createRestructurePlan(
    SNAPSHOT,
    { path: PATHS.ROOT, requests, rules },
    () => null,
  );
}

/**
 * The decision a plan holds for the root files of a created fractal.
 * @param result - The plan.
 * @returns The decision, or undefined when no request carries one.
 */
function rootFilesDecision(result: RestructurePlan) {
  return [...result.unresolved, ...result.moves]
    .flatMap(({ decisions }) => decisions)
    .find(
      ({ reason }) => reason === RESTRUCTURE_DECISION_REASONS.FRACTAL_ROOT_FILES,
    );
}

describe('a plan predicts the root files of the fractal it creates', () => {
  it('names a file already in the target directory that no request moves out', () => {
    const decision = rootFilesDecision(plan([UNIT_REQUEST]));
    expect(decision?.message).toContain(PATHS.EXISTING_EXTRA);
    expect(decision?.message).not.toContain('/project/y/value/value.ts');
  });

  it('gives no reason when the same plan moves that file out', () => {
    expect(
      rootFilesDecision(plan([UNIT_REQUEST, EXTRA_REQUEST])),
    ).toBeUndefined();
  });

  it('lists the unit itself when the directory name differs from its stem', () => {
    const decision = rootFilesDecision(
      plan([{ ...UNIT_REQUEST, organNameHint: 'core' }]),
    );
    expect(decision?.message).toContain('/project/y/core/value.ts');
  });

  it('names every root file of an independent directory unit that no rule allows', () => {
    const decision = rootFilesDecision(
      plan([
        {
          sourcePath: PATHS.PACKAGE,
          consumerPaths: [PATHS.CONSUMER],
          contractIntent: 'independent',
        },
      ]),
    );
    expect(decision?.message).toContain('/project/y/pkg/one.ts');
    expect(decision?.message).toContain('/project/y/pkg/two.ts');
  });

  it('gives no reason when the same plan moves the root files of a directory unit out', () => {
    const result = plan([
      { ...UNIT_REQUEST, sourcePath: PATHS.PACKAGE },
      { ...EXTRA_REQUEST, sourcePath: PATHS.PACKAGE_ONE },
      { ...EXTRA_REQUEST, sourcePath: PATHS.PACKAGE_TWO },
    ]);
    expect(rootFilesDecision(result)).toBeUndefined();
  });

  it('accepts the entry point and framework file a directory unit brings along', () => {
    expect(
      rootFilesDecision(plan([{ ...UNIT_REQUEST, sourcePath: PATHS.RUNNER }])),
    ).toBeUndefined();
  });

  it('names a file another request of the plan lands at the new root', () => {
    const decision = rootFilesDecision(
      plan([
        { ...UNIT_REQUEST, sourcePath: PATHS.PACKAGE_ONE },
        {
          ...EXTRA_REQUEST,
          sourcePath: PATHS.PACKAGE_TWO,
          organNameHint: 'one',
        },
      ]),
    );
    expect(decision?.message).toContain('/project/y/one/two.ts');
    expect(decision?.message).not.toContain('/project/y/one/one.ts');
  });

  it('lets only one of two units with the same stem take the directory name', () => {
    const result = plan([
      { ...UNIT_REQUEST, sourcePath: `${PATHS.TWIN}/svc.ts` },
      { ...UNIT_REQUEST, sourcePath: `${PATHS.TWIN}/svc.tsx` },
    ]);
    expect(rootFilesDecision(result)?.message).toContain('/project/y/svc/svc.tsx');
    expect(result.moves).toEqual([]);
  });

  it('gives no reason once the zero-peer-file rule is disabled', () => {
    const rules = getActiveRules(
      loadBuiltinRules({ 'zero-peer-file': { enabled: false } }),
    );
    expect(rootFilesDecision(plan([UNIT_REQUEST], rules))).toBeUndefined();
  });

  it('gives no reason once structure.allowedPeers lists the file', () => {
    const rules = getActiveRules(
      loadBuiltinRules(undefined, [{ basename: 'extra.ts' }]),
    );
    expect(rootFilesDecision(plan([UNIT_REQUEST], rules))).toBeUndefined();
  });
});
