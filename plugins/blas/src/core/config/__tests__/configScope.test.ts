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

let repo = '';
let stateDir = '';
const previousState = process.env.CLAUDE_CONFIG_DIR;

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'blas-config-repo-'));
  mkdirSync(join(repo, '.git'));
  stateDir = mkdtempSync(join(tmpdir(), 'blas-config-state-'));
  process.env.CLAUDE_CONFIG_DIR = stateDir;
});

afterEach(() => {
  process.env.CLAUDE_CONFIG_DIR = previousState;
  rmSync(repo, { recursive: true, force: true });
  rmSync(stateDir, { recursive: true, force: true });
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
    expect(snapshot.warnings.length).toBeGreaterThan(0);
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
