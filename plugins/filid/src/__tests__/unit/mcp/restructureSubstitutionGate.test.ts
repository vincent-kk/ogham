import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { McpToolName } from '../../../constants/mcpToolNames.js';
import { SUBSTITUTIONS_UNDECLARED_CODE } from '../../../constants/substitutionDiagnostic.js';
import { createDefaultConfig } from '../../../core/infra/configLoader/index.js';
import { materializeToolEnvelope } from '../../../core/infra/artifactStore/index.js';
import {
  type RestructureResult,
  handleRestructure,
} from '../../../mcp/tools/restructure/index.js';
import type { RestructurePlanSummary } from '../../../types/report.js';
import type { RestructurePlanData } from '../../../types/report.js';
import type { ToolPayload } from '../../../types/toolEnvelope.js';
import { createFixtureProjectRoot } from '../../integration/helpers/createFixtureProjectRoot.js';
import { seedFacts } from '../../integration/helpers/seedFacts.js';
import { FIXTURE_INTENT } from '../../integration/reviewFlow/helpers/reviewFlowRepositoryFiles.js';

import { writeReviewStateFixtureFile } from './reviewState/helpers/writeReviewStateFixtureFile.js';

/** Project files: one fractal pair whose unit is moved, and a root `tsconfig.json` declaring a path substitution. */
const PROJECT_FILES: Readonly<Record<string, string>> = {
  'package.json': '{ "name": "fixture" }\n',
  'tsconfig.json':
    '{ "compilerOptions": { "paths": { "@/*": ["app/*"] } } }\n',
  'app/INTENT.md': FIXTURE_INTENT,
  'app/index.ts': "export { a } from './a/index.js';\n",
  'app/a/INTENT.md': FIXTURE_INTENT,
  'app/a/index.ts': "export { value } from './value.js';\n",
  'app/a/value.ts': 'export const value = 1;\n',
};

/** Temporary project root of the running case. */
let projectRoot: string;

afterEach(() => {
  rmSync(projectRoot, { recursive: true, force: true });
});

/**
 * Write the fixture project and give it facts.
 * @param withAliases - Whether `.filid/config.json` declares the substitution as a resolution alias.
 * @returns Nothing; `projectRoot` holds the project.
 */
async function writeProject(withAliases: boolean): Promise<void> {
  projectRoot = createFixtureProjectRoot('filid-substitution-gate-');
  for (const [path, content] of Object.entries(PROJECT_FILES))
    writeReviewStateFixtureFile(projectRoot, path, content);
  if (withAliases)
    writeReviewStateFixtureFile(
      projectRoot,
      '.filid/config.json',
      JSON.stringify({
        ...createDefaultConfig(),
        resolution: { aliases: [{ from: '@/*', to: 'app/*' }] },
      }),
    );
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
 * Plan moving the fixture's unit into an organ, then run the precondition on the plan.
 * @returns The plan result and the precondition result.
 */
async function planAndCheck() {
  const plan = await handleRestructure({
    action: 'plan',
    path: projectRoot,
    requests: [
      {
        sourcePath: join(projectRoot, 'app/a/value.ts'),
        contractIntent: 'internal',
        organNameHint: 'model',
      },
    ],
  });
  if (!isPlanPayload(plan)) throw new Error('plan action returned no plan');
  const planPath = materializeToolEnvelope(McpToolName.RESTRUCTURE, plan)
    .artifact?.path;
  if (!planPath) throw new Error('restructure plan was not persisted');
  const precondition = await handleRestructure({
    action: 'precondition',
    path: projectRoot,
    planPath,
  });
  return { plan, precondition };
}

describe('undeclared path substitutions gate restructure plans', () => {
  it('is indeterminate while a substitution is declared but resolution.aliases is empty', async () => {
    await writeProject(false);
    const { plan, precondition } = await planAndCheck();
    expect(plan.status).toBe('indeterminate');
    expect(plan.diagnostics.map(({ code }) => code)).toContain(
      SUBSTITUTIONS_UNDECLARED_CODE,
    );
    expect(precondition.status).toBe('indeterminate');
  });

  it('is ok once resolution.aliases declares the substitution', async () => {
    await writeProject(true);
    const { plan, precondition } = await planAndCheck();
    expect(plan.status).toBe('ok');
    expect(precondition.status).toBe('ok');
  });
});
