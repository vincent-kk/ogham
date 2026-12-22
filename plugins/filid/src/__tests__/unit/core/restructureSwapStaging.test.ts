import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { handleRestructure } from '../../../mcp/tools/restructure/index.js';
import { writeSharedUnitRestructureProject } from '../../integration/reviewFlow/helpers/writeSharedUnitRestructureProject.js';

/** Temporary project removed after each case. */
let projectRoot: string | undefined;

afterEach(() => {
  if (projectRoot) rmSync(projectRoot, { recursive: true, force: true });
  projectRoot = undefined;
});

/**
 * Plan staging the shared unit under the temporary name `staging`.
 * @param contractIntent - Contract intent of the staging request.
 * @returns The plan payload.
 */
async function planStaging(contractIntent: 'internal' | 'independent') {
  projectRoot = await writeSharedUnitRestructureProject();
  return handleRestructure({
    action: 'plan',
    path: projectRoot,
    requests: [
      {
        sourcePath: join(projectRoot, 'domain/a/value.ts'),
        consumerPaths: [
          join(projectRoot, 'domain/a/use.ts'),
          join(projectRoot, 'domain/b/use.ts'),
        ],
        contractIntent,
        organNameHint: 'staging',
      },
    ],
  });
}

describe('a swap stages the first unit as an organ under the temporary name', () => {
  it('places an internal unit under the temporary name as an organ without a decision', async () => {
    const plan = await planStaging('internal');
    expect(plan.data).toMatchObject({
      unresolved: [],
      moves: [
        {
          targetPath: join(projectRoot ?? '', 'domain/staging/value.ts'),
          targetNodeType: 'organ',
        },
      ],
    });
  });

  it('stages an already-fractal directory unit as an independent fractal under the temporary name', async () => {
    projectRoot = await writeSharedUnitRestructureProject();
    const plan = await handleRestructure({
      action: 'plan',
      path: projectRoot,
      requests: [
        {
          sourcePath: join(projectRoot, 'domain/b'),
          consumerPaths: [join(projectRoot, 'index.ts')],
          contractIntent: 'independent',
          organNameHint: 'staging',
        },
      ],
    });
    expect(plan.data).toMatchObject({
      unresolved: [],
      moves: [{ targetNodeType: 'fractal' }],
    });
  });

  it('refuses to stage a file unit as an independent fractal named differently from it', async () => {
    const plan = await planStaging('independent');
    expect(plan.data).toMatchObject({
      moves: [],
      unresolved: [
        {
          decisionReasons: ['fractal-root-files'],
          decisions: [
            {
              message: expect.stringContaining(
                join(projectRoot ?? '', 'domain/staging/value.ts'),
              ),
            },
          ],
        },
      ],
    });
  });
});
