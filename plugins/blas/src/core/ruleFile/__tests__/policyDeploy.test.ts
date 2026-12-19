// filid:contract AC-deployment
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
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
const OTHER_CONFIG: BlasConfig = { level: 'rewrite', tastes: [] };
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
  repo = realpathSync(mkdtempSync(join(tmpdir(), 'blas-deploy-repo-')));
  mkdirSync(join(repo, '.git'));
  stateDir = realpathSync(mkdtempSync(join(tmpdir(), 'blas-deploy-state-')));
  codexHome = realpathSync(mkdtempSync(join(tmpdir(), 'blas-deploy-codex-')));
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

function deploy(scope: ConfigScope, config: BlasConfig = CONFIG, root = repo) {
  const plan = planPolicy(root, source, scope, config);
  return applyPolicy(root, source, scope, config, plan.revision ?? null);
}

function actionOf(result: {
  outcomes: readonly { id: string; action: string }[];
}): string | undefined {
  return result.outcomes.find((outcome) => outcome.id === POLICY_ID)?.action;
}

describe('policy deployment', () => {
  it('plans a copy on a clean user scope and writes nothing', () => {
    const plan = planPolicy(repo, source, 'user', CONFIG);
    expect(actionOf(plan)).toBe('copy');
    expect(plan.applied).toBe(false);
    expect(plan.deployed).toBeNull();
    expect(typeof plan.revision).toBe('string');
    expect(existsSync(userFile())).toBe(false);
  });

  it('writes the composed text when applied with the plan revision', () => {
    const result = deploy('user');
    expect(result.applied).toBe(true);
    expect(readFileSync(userFile(), 'utf8')).toBe(
      composePolicy(source, CONFIG),
    );
  });

  it('reports unchanged on a second apply', () => {
    deploy('user');
    expect(actionOf(deploy('user'))).toBe('unchanged');
  });

  it('plans a hand-edited file as an update and overwrites it on apply', () => {
    deploy('user');
    writeFileSync(userFile(), 'edited by hand\n');
    const plan = planPolicy(repo, source, 'user', CONFIG);
    expect(actionOf(plan)).toBe('update');
    expect(plan.deployed).toBe('edited by hand\n');
    applyPolicy(repo, source, 'user', CONFIG, plan.revision ?? null);
    expect(readFileSync(userFile(), 'utf8')).toBe(
      composePolicy(source, CONFIG),
    );
  });

  it('refuses a stale revision with conflict outcomes and unchanged bytes', () => {
    deploy('user');
    const plan = planPolicy(repo, source, 'user', OTHER_CONFIG);
    writeFileSync(userFile(), 'changed after the plan\n');
    const result = applyPolicy(
      repo,
      source,
      'user',
      OTHER_CONFIG,
      plan.revision ?? null,
    );
    expect(result.applied).toBe(false);
    expect(result.outcomes.map((outcome) => outcome.action)).toEqual([
      'conflict',
    ]);
    expect(readFileSync(userFile(), 'utf8')).toBe('changed after the plan\n');
  });

  it('refuses a null revision and writes nothing', () => {
    const result = applyPolicy(repo, source, 'user', CONFIG, null);
    expect(result.applied).toBe(false);
    expect(actionOf(result)).toBe('conflict');
    expect(existsSync(userFile())).toBe(false);
  });

  it('reports the user copy as other scope when planning the project scope', () => {
    deploy('user');
    const plan = planPolicy(repo, source, 'project', CONFIG);
    expect(plan.otherScope?.scope).toBe('user');
    expect(plan.otherScope?.removed).toBe(false);
  });

  it('moves the policy from user to project', () => {
    deploy('user');
    const result = deploy('project');
    expect(result.applied).toBe(true);
    expect(result.otherScope?.removed).toBe(true);
    expect(existsSync(projectFile())).toBe(true);
    expect(existsSync(userFile())).toBe(false);
  });

  it('moves the policy from project to user', () => {
    deploy('project');
    const result = deploy('user');
    expect(result.applied).toBe(true);
    expect(result.otherScope?.scope).toBe('project');
    expect(existsSync(userFile())).toBe(true);
    expect(existsSync(projectFile())).toBe(false);
  });

  it('tracks sync state in the status as the selection changes', () => {
    deploy('user');
    const composed = composePolicy(source, CONFIG);
    expect(getPolicyStatus(repo, 'user', composed).inSync).toBe(true);
    const changed = composePolicy(source, OTHER_CONFIG);
    const status = getPolicyStatus(repo, 'user', changed);
    expect(status.deployed).toBe(true);
    expect(status.inSync).toBe(false);
    expect(status.deployedText).toBe(composed);
  });

  it('writes a marked section into AGENTS.md on codex and keeps outside text', () => {
    process.env.OGHAM_HOST = 'codex';
    writeFileSync(join(repo, 'AGENTS.md'), '# Existing notes\n');
    const result = deploy('project');
    const text = readFileSync(join(repo, 'AGENTS.md'), 'utf8');
    expect(result.applied).toBe(true);
    expect(text).toContain('# Existing notes');
    expect(text).toContain(START_MARKER);
    const composed = composePolicy(source, CONFIG);
    expect(getPolicyStatus(repo, 'project', composed).deployedText).toBe(
      composed.trim(),
    );
  });

  it('keeps a single section when codex deploys twice', () => {
    process.env.OGHAM_HOST = 'codex';
    deploy('project');
    expect(actionOf(deploy('project'))).toBe('unchanged');
    const text = readFileSync(join(repo, 'AGENTS.md'), 'utf8');
    expect(text.split(START_MARKER)).toHaveLength(2);
  });

  it('reports unsupported on an unknown host', () => {
    process.env.OGHAM_HOST = 'other';
    const plan = planPolicy(repo, source, 'user', CONFIG);
    expect(plan.applied).toBe(false);
    expect(actionOf(plan)).toBe('unsupported');
    expect(plan.target).toBeNull();
  });

  it('resolves the project target at the git root from a subdirectory', () => {
    const nested = join(repo, 'packages', 'app');
    mkdirSync(nested, { recursive: true });
    const result = deploy('project', CONFIG, nested);
    expect(result.applied).toBe(true);
    expect(existsSync(projectFile())).toBe(true);
    expect(existsSync(join(nested, '.claude'))).toBe(false);
  });

  it('keeps the file just written when both scopes resolve to one path', () => {
    process.env.CLAUDE_CONFIG_DIR = join(repo, '.claude');
    const plan = planPolicy(repo, source, 'project', CONFIG);
    expect(plan.otherScope).toBeUndefined();
    const result = deploy('project');
    expect(result.applied).toBe(true);
    expect(result.otherScope).toBeUndefined();
    expect(existsSync(projectFile())).toBe(true);
  });
});
