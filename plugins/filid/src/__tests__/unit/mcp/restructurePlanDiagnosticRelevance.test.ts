import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { McpToolName } from '../../../constants/mcpToolNames.js';
import { materializeToolEnvelope } from '../../../core/infra/artifactStore/index.js';
import {
  type RestructureResult,
  handleRestructure,
} from '../../../mcp/tools/restructure/index.js';
import type {
  RestructurePlanData,
  RestructurePlanSummary,
} from '../../../types/report.js';
import type { ToolPayload } from '../../../types/toolEnvelope.js';
import { seedFacts } from '../../integration/helpers/seedFacts.js';
import { createFixtureProjectRoot } from '../../integration/helpers/createFixtureProjectRoot.js';
import { FIXTURE_INTENT } from '../../integration/reviewFlow/helpers/reviewFlowRepositoryFiles.js';

import { writeReviewStateFixtureFile } from './reviewState/helpers/writeReviewStateFixtureFile.js';

/** Project files: the root owns nothing, so files at the root and `package.json` have no owning fractal. */
const PROJECT_FILES: Readonly<Record<string, string>> = {
  'package.json': '{ "name": "fixture" }\n',
  'app/INTENT.md': FIXTURE_INTENT,
  'app/index.ts':
    "export { a } from './a/index.js';\nexport { cli } from './cli.js';\n",
  'app/cli.ts': "import pkg from '../package.json';\n\nexport const cli = pkg;\n",
  'app/a/INTENT.md': FIXTURE_INTENT,
  'app/a/index.ts': "export { value } from './value.js';\n",
  'app/a/value.ts': 'export const value = 1;\n',
  'app/b/INTENT.md': FIXTURE_INTENT,
  'app/b/index.ts': "export { b } from './use.js';\n",
  'app/b/use.ts':
    "import { value } from '../a/value.js';\n\nexport const b = value + 1;\n",
  'app/c/INTENT.md': FIXTURE_INTENT,
  'app/c/index.ts': "export { c } from './use.js';\n",
  'app/c/use.ts':
    "import { value } from '../a/value.js';\n\nexport const c = value + 2;\n",
};

/** Temporary project root of the running case. */
let projectRoot: string;

afterEach(() => {
  rmSync(projectRoot, { recursive: true, force: true });
});

/**
 * Write the fixture project and give it facts.
 * @returns Nothing; `projectRoot` holds the project.
 */
async function writeProject(): Promise<void> {
  projectRoot = createFixtureProjectRoot('filid-plan-relevance-');
  for (const [path, content] of Object.entries(PROJECT_FILES))
    writeReviewStateFixtureFile(projectRoot, path, content);
  await seedFacts(projectRoot);
}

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
 * Plan moving one file of the fixture project into an organ.
 * @param file - Project-relative path of the file to move.
 * @returns The plan result and the persisted artifact path.
 */
async function planMove(file: string) {
  const plan = await handleRestructure({
    action: 'plan',
    path: projectRoot,
    requests: [
      {
        sourcePath: join(projectRoot, file),
        contractIntent: 'internal',
        organNameHint: 'model',
      },
    ],
  });
  if (!isPlanPayload(plan)) throw new Error('plan action returned no plan');
  const planPath = materializeToolEnvelope(McpToolName.RESTRUCTURE, plan)
    .artifact?.path;
  if (!planPath) throw new Error('restructure plan was not persisted');
  return { plan, planPath };
}

describe('a plan is gated only on diagnostics that touch its moves', () => {
  it('plans and passes the precondition beside an unowned reference no move touches', async () => {
    await writeProject();
    const { plan, planPath } = await planMove('app/a/value.ts');
    expect(plan.status).toBe('ok');
    expect(plan.diagnostics.map(({ code }) => code)).toContain(
      'unowned-local-dependency',
    );
    const precondition = await handleRestructure({
      action: 'precondition',
      path: projectRoot,
      planPath,
    });
    expect(precondition.status).toBe('ok');
  });

  it('is indeterminate when the moved file holds the unowned reference', async () => {
    await writeProject();
    const { plan } = await planMove('app/cli.ts');
    expect(plan.status).toBe('indeterminate');
  });

  it('is indeterminate when an unowned file references the moved unit', async () => {
    await writeProject();
    writeReviewStateFixtureFile(
      projectRoot,
      'tool.config.ts',
      "import { value } from './app/a/value.js';\n\nexport const config = value;\n",
    );
    await seedFacts(projectRoot);
    const { plan } = await planMove('app/a/value.ts');
    expect(plan.status).toBe('indeterminate');
  });

  it('is indeterminate when a removed config key was discarded', async () => {
    await writeProject();
    writeReviewStateFixtureFile(
      projectRoot,
      '.filid/config.json',
      '{"version":"1.0","rules":{"index-barrel-pattern":{"enabled":true}}}\n',
    );
    await seedFacts(projectRoot);
    const { plan, planPath } = await planMove('app/a/value.ts');
    expect(plan.diagnostics.map(({ code }) => code)).toContain(
      'config-key-discarded',
    );
    expect(plan.status).toBe('indeterminate');
    const precondition = await handleRestructure({
      action: 'precondition',
      path: projectRoot,
      planPath,
    });
    expect(precondition.status).toBe('indeterminate');
  });

  it('ignores a diagnostic explained by an unrelated unknown file', async () => {
    await writeProject();
    writeReviewStateFixtureFile(projectRoot, 'app/z/INTENT.md', FIXTURE_INTENT);
    writeReviewStateFixtureFile(projectRoot, 'app/z/index.ts', 'export {};\n');
    await seedFacts(projectRoot);
    writeReviewStateFixtureFile(
      projectRoot,
      'app/z/index.ts',
      'export const z = 1;\n',
    );
    const { plan } = await planMove('app/a/value.ts');
    expect(plan.status).toBe('ok');
    expect(plan.data?.unknownFiles.other.map(({ path }) => path)).toEqual([
      'app/z/index.ts',
    ]);
  });
});
