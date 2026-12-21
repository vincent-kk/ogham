import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

import {
  portableDirname as dirname,
  portableJoin as join,
} from '@ogham/cross-platform';
import { afterEach, describe, expect, it } from 'vitest';

import { createAdapterRegistry } from '../../../adapters/index.js';
import { seedFacts } from '../../../__tests__/integration/helpers/seedFacts.js';
import { createDefaultConfig } from '../../infra/configLoader/index.js';
import { createProjectSnapshot } from '../index.js';

const roots: string[] = [];

/**
 * Create a project declaring a path substitution next to one fractal.
 * @returns Absolute path of the project root.
 */
function substitutingProject(): string {
  const root = mkdtempSync(join(tmpdir(), 'filid-substitution-snapshot-'));
  roots.push(root);
  const files: Record<string, string> = {
    'package.json': '{"name":"substituting"}',
    'tsconfig.json': '{"compilerOptions":{"paths":{"@/*":["src/*"]}}}',
    'src/INTENT.md': '# src',
    'src/index.ts': "export { helper } from './helper.js';",
    'src/helper.ts': 'export const helper = 1;',
  };
  for (const [relativePath, content] of Object.entries(files)) {
    const path = join(root, relativePath);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content, 'utf8');
  }
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe('resolution-aliases-undeclared diagnostic', () => {
  it('warns without changing any analysis axis when aliases are empty', async () => {
    const root = substitutingProject();
    await seedFacts(root);

    const snapshot = await createProjectSnapshot(
      root,
      createAdapterRegistry(),
      createDefaultConfig(),
    );

    const diagnostics = snapshot.diagnostics.filter(
      (diagnostic) => diagnostic.code === 'resolution-aliases-undeclared',
    );
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.affects).toEqual([]);
    expect(diagnostics[0]?.path).toBe(snapshot.projectRoot);
    expect(diagnostics[0]?.message).toContain('tsconfig.json');
    expect(diagnostics[0]?.message).not.toContain(snapshot.projectRoot);
    expect(snapshot.dependencyGraph.certainty).toBe('exact');
  });

  it('is absent once resolution.aliases declares a substitution', async () => {
    const root = substitutingProject();
    const config = {
      ...createDefaultConfig(),
      resolution: { aliases: [{ from: '@/*', to: 'src/*' }] },
    };
    mkdirSync(join(root, '.filid'), { recursive: true });
    writeFileSync(join(root, '.filid/config.json'), JSON.stringify(config));
    await seedFacts(root);

    const snapshot = await createProjectSnapshot(
      root,
      createAdapterRegistry(),
      config,
    );

    expect(
      snapshot.diagnostics.some(
        (diagnostic) => diagnostic.code === 'resolution-aliases-undeclared',
      ),
    ).toBe(false);
  });

  it('is absent when the dependency axis is not collected', async () => {
    const root = substitutingProject();
    await seedFacts(root);

    const snapshot = await createProjectSnapshot(
      root,
      createAdapterRegistry(),
      createDefaultConfig(),
      { axes: { dependencies: false } },
    );

    expect(
      snapshot.diagnostics.some(
        (diagnostic) => diagnostic.code === 'resolution-aliases-undeclared',
      ),
    ).toBe(false);
  });
});
