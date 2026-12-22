import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { McpToolName } from '../../constants/mcpToolNames.js';
import { materializeToolEnvelope } from '../../core/infra/artifactStore/index.js';
import {
  type RestructureResult,
  handleRestructure,
} from '../../mcp/tools/restructure/index.js';
import type {
  RestructurePlanData,
  RestructurePlanSummary,
} from '../../types/report.js';
import type { RestructurePlan } from '../../types/restructure.js';
import type { ToolPayload } from '../../types/toolEnvelope.js';

import { seedFacts } from './helpers/seedFacts.js';
import { writeSharedUnitRestructureProject } from './reviewFlow/helpers/writeSharedUnitRestructureProject.js';

/** Temporary project removed after each case. */
let projectRoot: string;

afterEach(() => rmSync(projectRoot, { recursive: true, force: true }));

/**
 * Narrow a restructure result to the plan action's payload.
 * @param payload Result of any restructure action.
 * @returns Whether the payload carries a plan summary.
 */
function isPlanPayload(
  payload: RestructureResult,
): payload is ToolPayload<RestructurePlanSummary, RestructurePlanData> {
  return 'planId' in payload.summary;
}

/**
 * Plan one directory unit of the swap as an independent fractal.
 * @param directory - Directory under `domain` that moves.
 * @param organNameHint - Name the directory takes under `domain`.
 * @returns The plan payload.
 */
function planDirectory(directory: string, organNameHint: string) {
  return handleRestructure({
    action: 'plan',
    path: projectRoot,
    requests: [
      {
        sourcePath: join(projectRoot, 'domain', directory),
        consumerPaths: [join(projectRoot, 'domain/index.ts')],
        contractIntent: 'independent',
        organNameHint,
      },
    ],
  });
}

/**
 * Carry out a plan the way an external actor would: rename every directory,
 * rewrite each affected import to its suggested specifier, then reseed facts.
 * @param plan - Plan whose moves run in order and whose imports are rewritten after the last move.
 * @returns Nothing; the project tree and its facts hold the executed plan.
 * @throws When an affected import carries no suggested specifier.
 */
async function executePlan(plan: RestructurePlan): Promise<void> {
  for (const move of plan.moves) {
    mkdirSync(dirname(move.targetPath), { recursive: true });
    renameSync(move.sourcePath, move.targetPath);
  }
  for (const rewrite of plan.moves.flatMap((move) => move.affectedImports)) {
    if (!rewrite.suggestedSpecifier)
      throw new Error(
        `No suggested specifier for ${rewrite.consumerPath} "${rewrite.currentSpecifier}".`,
      );
    writeFileSync(
      rewrite.consumerPath,
      readFileSync(rewrite.consumerPath, 'utf8').replace(
        `'${rewrite.currentSpecifier}'`,
        `'${rewrite.suggestedSpecifier}'`,
      ),
    );
  }
  await seedFacts(projectRoot);
}

/**
 * Plan one directory move, execute it, and run postcondition.
 * @param directory - Directory under `domain` that moves.
 * @param organNameHint - Name the directory takes under `domain`.
 * @returns The postcondition payload.
 * @throws When the plan is not a clean single-move plan.
 */
async function runStep(directory: string, organNameHint: string) {
  const plan = await planDirectory(directory, organNameHint);
  if (
    !isPlanPayload(plan) ||
    !plan.data ||
    plan.data.moves.length !== 1 ||
    plan.data.unresolved.length
  )
    throw new Error(
      `Step ${directory} -> ${organNameHint}: ${JSON.stringify(plan)}`,
    );
  const data = plan.data;
  const planPath = materializeToolEnvelope(McpToolName.RESTRUCTURE, plan)
    .artifact?.path;
  if (!planPath) throw new Error('restructure plan was not persisted');
  await executePlan(data);
  return handleRestructure({
    action: 'postcondition',
    path: projectRoot,
    planPath,
  });
}

describe('exchanging the names of two fractal directories', () => {
  it('reports a swap, and the staged procedure leaves both directories at their exchanged names', async () => {
    projectRoot = await writeSharedUnitRestructureProject();
    writeFileSync(
      join(projectRoot, 'domain/b/use.ts'),
      'export const b = 2;\n',
    );
    await seedFacts(projectRoot);

    const swap = await handleRestructure({
      action: 'plan',
      path: projectRoot,
      requests: ['a', 'b'].map((directory, index) => ({
        sourcePath: join(projectRoot, 'domain', directory),
        consumerPaths: [join(projectRoot, 'domain/index.ts')],
        contractIntent: 'independent' as const,
        organNameHint: ['b', 'a'][index],
      })),
    });
    expect(swap.data).toMatchObject({
      moves: [],
      unresolved: [
        {
          decisions: [
            { nextAction: expect.stringContaining('Stage the exchange') },
          ],
        },
        {
          decisions: [
            { nextAction: expect.stringContaining('Stage the exchange') },
          ],
        },
      ],
    });

    const steps: [string, string][] = [
      ['a', 'staging'],
      ['b', 'a'],
      ['staging', 'b'],
    ];
    for (const [directory, hint] of steps) {
      const result = await runStep(directory, hint);
      expect({
        step: `${directory} -> ${hint}`,
        status: result.status,
        data: result.data,
      }).toMatchObject({ status: 'ok', data: { valid: true, findings: [] } });
    }

    for (const directory of ['a', 'b'])
      for (const file of ['INTENT.md', 'index.ts'])
        expect(existsSync(join(projectRoot, 'domain', directory, file))).toBe(
          true,
        );
    expect(existsSync(join(projectRoot, 'domain/staging'))).toBe(false);
    expect(existsSync(join(projectRoot, 'domain/b/value.ts'))).toBe(true);
    expect(
      readFileSync(join(projectRoot, 'domain/a/use.ts'), 'utf8'),
    ).toContain('export const b');
  });
});
