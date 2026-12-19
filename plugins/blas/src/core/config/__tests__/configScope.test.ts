import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadPolicySource } from '../../ruleFile/index.js';
import { loadConfigScope } from '../loaders/loadConfigScope.js';
import { writeConfig } from '../loaders/writeConfig.js';
import { configLayers } from '../utils/configLayers.js';

const pluginRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const { manifest } = loadPolicySource(pluginRoot);
const DEFAULTS = { level: 'copyedit', tastes: [] };

const ENV_KEYS = [
  'CLAUDE_CONFIG_DIR',
  'CODEX_HOME',
  'OGHAM_HOST',
  'PLUGIN_DATA',
  'ANTIGRAVITY_CONVERSATION_ID',
] as const;

let repo = '';
let stateDir = '';
let codexHome = '';
const saved = new Map<string, string | undefined>();

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'blas-config-repo-'));
  mkdirSync(join(repo, '.git'));
  stateDir = mkdtempSync(join(tmpdir(), 'blas-config-state-'));
  codexHome = mkdtempSync(join(tmpdir(), 'blas-config-codex-'));
  for (const key of ENV_KEYS) saved.set(key, process.env[key]);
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

function writeLayer(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

describe('config layers', () => {
  it('opens a fresh setup on the user scope with default configs', () => {
    const snapshot = loadConfigScope(repo, manifest);
    expect(snapshot.initialScope).toBe('user');
    expect(snapshot.configByScope.user).toEqual(DEFAULTS);
    expect(snapshot.configByScope.project).toEqual(DEFAULTS);
    expect(snapshot.exists).toEqual({ user: false, project: false });
  });

  it('opens on the user scope when only the user layer exists', () => {
    writeLayer(configLayers(repo).user, '{"level":"rewrite"}');
    const snapshot = loadConfigScope(repo, manifest);
    expect(snapshot.initialScope).toBe('user');
    expect(snapshot.configByScope.user.level).toBe('rewrite');
  });

  it('opens on the project scope when the project layer exists', () => {
    writeLayer(configLayers(repo).project ?? '', '{"level":"proofread"}');
    const snapshot = loadConfigScope(repo, manifest);
    expect(snapshot.initialScope).toBe('project');
    expect(snapshot.configByScope.project.level).toBe('proofread');
  });

  it('lets the project view inherit user tastes when the project sets only the level', () => {
    writeLayer(
      configLayers(repo).user,
      '{"level":"copyedit","tastes":["full-terms"]}',
    );
    writeLayer(configLayers(repo).project ?? '', '{"level":"line-edit"}');
    const { configByScope } = loadConfigScope(repo, manifest);
    expect(configByScope.project).toEqual({
      level: 'line-edit',
      tastes: ['full-terms'],
    });
    expect(configByScope.user.level).toBe('copyedit');
  });

  it('turns a corrupt user file into defaults and a warning', () => {
    writeLayer(configLayers(repo).user, '{not json');
    const snapshot = loadConfigScope(repo, manifest);
    expect(snapshot.configByScope.user).toEqual(DEFAULTS);
    expect(snapshot.warnings).toHaveLength(1);
    expect(snapshot.warnings[0]).toContain(configLayers(repo).user);
  });

  it('reports a user-layer warning once, not again under the project layer', () => {
    writeLayer(configLayers(repo).user, '{"tastes":["no-such-taste"]}');
    writeLayer(configLayers(repo).project ?? '', '{"level":"copyedit"}');
    const { warnings } = loadConfigScope(repo, manifest);
    expect(warnings.filter((w) => w.startsWith('user:'))).toHaveLength(1);
    expect(warnings.filter((w) => w.startsWith('project:'))).toHaveLength(0);
  });

  it('reports a project warning too when the project layer holds the same bad value', () => {
    writeLayer(configLayers(repo).user, '{"tastes":["no-such-taste"]}');
    writeLayer(
      configLayers(repo).project ?? '',
      '{"tastes":["no-such-taste"]}',
    );
    const { warnings } = loadConfigScope(repo, manifest);
    expect(warnings.filter((w) => w.startsWith('user:'))).toHaveLength(1);
    expect(warnings.filter((w) => w.startsWith('project:'))).toHaveLength(1);
  });

  it('reports the project layer too when the inherited level rules out its own taste', () => {
    writeLayer(
      configLayers(repo).user,
      '{"level":"proofread","tastes":["full-terms"]}',
    );
    writeLayer(configLayers(repo).project ?? '', '{"tastes":["full-terms"]}');
    const { warnings } = loadConfigScope(repo, manifest);
    expect(warnings.filter((w) => w.startsWith('user:'))).toHaveLength(1);
    expect(warnings.filter((w) => w.startsWith('project:'))).toHaveLength(1);
  });

  it('reads and writes the root project file from a nested directory', () => {
    const nested = join(repo, 'packages', 'app');
    mkdirSync(nested, { recursive: true });
    writeLayer(join(repo, '.blas', 'config.json'), '{"level":"proofread"}');
    expect(loadConfigScope(nested, manifest).configByScope.project.level).toBe(
      'proofread',
    );
    const written = writeConfig(nested, 'project', {
      level: 'rewrite',
      tastes: [],
    });
    expect(written).toBe(join(repo, '.blas', 'config.json'));
    expect(existsSync(join(nested, '.blas'))).toBe(false);
  });

  it('writes the project layer without a gitignore', () => {
    const written = writeConfig(repo, 'project', {
      level: 'rewrite',
      tastes: [],
    });
    expect(written).toBe(join(repo, '.blas', 'config.json'));
    expect(JSON.parse(readFileSync(written, 'utf8'))).toEqual({
      level: 'rewrite',
      tastes: [],
    });
    expect(existsSync(join(repo, '.blas', '.gitignore'))).toBe(false);
  });

  it('leaves the project file untouched when the user layer is written', () => {
    const projectPath = join(repo, '.blas', 'config.json');
    writeLayer(projectPath, '{"level":"proofread"}');
    writeConfig(repo, 'user', { level: 'rewrite', tastes: [] });
    expect(readFileSync(projectPath, 'utf8')).toBe('{"level":"proofread"}');
    expect(readFileSync(configLayers(repo).user, 'utf8')).toContain('rewrite');
  });
});
