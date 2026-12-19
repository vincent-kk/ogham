// filid:contract AC-landing
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { ConfigScope } from '@ogham/cross-platform';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { POLICY_FILENAME, POLICY_ID } from '../../../constants/policy.js';
import type { BlasConfig } from '../../../types/config.js';
import { composePolicy } from '../compose/composePolicy.js';
import { loadPolicySource } from '../loaders/loadPolicySource.js';
import { getPolicyStatus } from '../status/getPolicyStatus.js';
import { applyPolicy } from '../sync/applyPolicy.js';
import { planPolicy } from '../sync/planPolicy.js';

const pluginRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const source = loadPolicySource(pluginRoot);
const CONFIG: BlasConfig = { level: 'copyedit', tastes: ['full-terms'] };
const ENV_KEYS = [
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;
const START_MARKER = '<!-- BLAS:START:blas_writing-policy.md -->';

let repo = '';
let stateDir = '';
let codexHome = '';
const saved = new Map<string, string | undefined>();

beforeEach(() => {
  for (const key of ENV_KEYS) saved.set(key, process.env[key]);
  repo = realpathSync(mkdtempSync(join(tmpdir(), 'blas-landing-repo-')));
  mkdirSync(join(repo, '.git'));
  stateDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-landing-state-')));
  codexHome = realpathSync(mkdtempSync(join(tmpdir(), 'blas-landing-codex-')));
  process.env.CLAUDE_CONFIG_DIR = stateDir;
  process.env.CODEX_HOME = codexHome;
  delete process.env.OGHAM_HOST;
  delete process.env.PLUGIN_DATA;
  delete process.env.ANTIGRAVITY_CONVERSATION_ID;
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = saved.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  for (const dir of [repo, stateDir, codexHome])
    rmSync(dir, { recursive: true, force: true });
});

const userFile = (): string => join(stateDir, 'rules', POLICY_FILENAME);
const projectFile = (): string =>
  join(repo, '.claude', 'rules', POLICY_FILENAME);

function deploy(scope: ConfigScope) {
  const plan = planPolicy(repo, source, scope, CONFIG);
  return applyPolicy(repo, source, scope, CONFIG, plan.revision ?? null);
}

function actionOf(result: {
  outcomes: readonly { id: string; action: string }[];
}): string | undefined {
  return result.outcomes.find((outcome) => outcome.id === POLICY_ID)?.action;
}

describe('policy landing', () => {
  it.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
    'reports applied false and keeps both copies when the other scope cannot be retired',
    () => {
      deploy('user');
      const rulesDir = join(stateDir, 'rules');
      chmodSync(rulesDir, 0o555);
      try {
        const result = deploy('project');
        expect(result.landed).toBe(true);
        expect(result.applied).toBe(false);
        expect(result.otherScope?.removed).toBe(false);
        expect(existsSync(projectFile())).toBe(true);
        expect(existsSync(userFile())).toBe(true);
      } finally {
        chmodSync(rulesDir, 0o755);
      }
    },
  );

  it('counts a codex relocate as landed and reports an unread section as out of sync', () => {
    process.env.OGHAM_HOST = 'codex';
    const composed = composePolicy(source, CONFIG);
    deploy('user');
    deploy('project');
    writeFileSync(join(repo, 'AGENTS.override.md'), '# override\n');
    expect(getPolicyStatus(repo, 'project', composed).inSync).toBe(false);
    const result = deploy('project');
    expect(actionOf(result)).toBe('relocate');
    expect(result.applied).toBe(true);
    expect(readFileSync(join(repo, 'AGENTS.override.md'), 'utf8')).toContain(
      START_MARKER,
    );
    expect(readFileSync(join(repo, 'AGENTS.md'), 'utf8')).not.toContain(
      START_MARKER,
    );
    expect(readFileSync(join(codexHome, 'AGENTS.md'), 'utf8')).not.toContain(
      START_MARKER,
    );
    expect(getPolicyStatus(repo, 'project', composed).inSync).toBe(true);
  });

  it.skipIf(process.platform === 'win32')(
    'keeps the file just written when the user rules directory links to the project one',
    () => {
      mkdirSync(join(repo, '.claude', 'rules'), { recursive: true });
      symlinkSync(join(repo, '.claude', 'rules'), join(stateDir, 'rules'));
      const result = deploy('project');
      expect(result.applied).toBe(true);
      expect(result.otherScope).toBeUndefined();
      expect(existsSync(projectFile())).toBe(true);
    },
  );

  it('reports landed false for a plan and a stale revision, true for a normal apply', () => {
    const plan = planPolicy(repo, source, 'user', CONFIG);
    expect(plan.landed).toBe(false);
    const stale = applyPolicy(repo, source, 'user', CONFIG, 'stale');
    expect(stale.landed).toBe(false);
    const result = applyPolicy(
      repo,
      source,
      'user',
      CONFIG,
      plan.revision ?? null,
    );
    expect(result.landed).toBe(true);
    expect(result.applied).toBe(true);
  });

  it('refuses a save when a copy appeared at the other scope after the preview', () => {
    const plan = planPolicy(repo, source, 'project', CONFIG);
    deploy('user');
    const result = applyPolicy(
      repo,
      source,
      'project',
      CONFIG,
      plan.revision ?? null,
    );
    expect(result.applied).toBe(false);
    expect(actionOf(result)).toBe('conflict');
    expect(existsSync(projectFile())).toBe(false);
    expect(existsSync(userFile())).toBe(true);
  });
});
