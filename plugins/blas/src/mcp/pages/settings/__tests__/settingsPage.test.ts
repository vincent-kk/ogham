import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

const SETTINGS_DIR = join(import.meta.dirname, '..');

const readApp = (): string =>
  readFileSync(join(SETTINGS_DIR, 'scripts/app.js'), 'utf8');

/**
 * The page is a standalone browser script, so nothing at build time connects
 * it to the state the server injects. These reads are what keep the scope
 * toggle honest about the layer it names. Contract: cross-platform DETAIL.md
 * "설정 페이지 계약".
 */
describe('settings page wiring', () => {
  it('opens on the scope the server chose without judging the layers', () => {
    const declaration = readApp().match(/var scope = [^;]+;/)?.[0];
    expect(declaration).toBeDefined();
    for (const initialScope of ['project', 'user']) {
      const injected = { initialScope };
      expect(
        runInNewContext(declaration + 'scope', { state: injected, injected }),
      ).toBe(initialScope);
    }
  });

  it('seats the level and the tastes from the chosen layer', () => {
    const app = readApp();
    const seat = app.slice(
      app.indexOf('function seatLayer()'),
      app.indexOf('function', app.indexOf('function seatLayer()') + 10),
    );
    expect(seat).toContain('state.layers[scope].config');
    expect(seat).toContain('level =');
    expect(seat).toContain('tastes =');
  });

  it('redraws level, tastes and preview when the scope changes', () => {
    const app = readApp();
    const useLayer = app.slice(
      app.indexOf('function useLayer()'),
      app.indexOf('function', app.indexOf('function useLayer()') + 10),
    );
    for (const call of [
      'seatLayer()',
      'renderLevels()',
      'renderTastes()',
      'refreshPreview()',
    ])
      expect(useLayer).toContain(call);
    expect(app).toMatch(/scope = option\[0\];\s*useLayer\(\);/);
  });

  it('builds the DOM from text only and names no host path or URL', () => {
    const app = readApp();
    expect(app).not.toContain('innerHTML');
    expect(app).not.toContain('.claude/rules/');
    expect(app).not.toMatch(/https?:\/\//);
  });
});
