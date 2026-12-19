// filid:contract AC-boundary-wiring
import { mkdtempSync, readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { portableDirname, portableJoin } from '@ogham/cross-platform';
import { describe, expect, it } from 'vitest';

import { Route, STATE_PLACEHOLDER } from '../constants/http.js';
import { ToolName } from '../constants/toolNames.js';

/**
 * Contracts that cross a language boundary.
 *
 * JSON config, the build script and the browser page cannot import from
 * `src/`, so each restates a value that something else also states. These
 * assertions make a mismatch fail a run instead of surfacing as a page that
 * never reaches its server.
 */
const packageRoot = portableJoin(
  portableDirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);

function read(...segments: string[]): string {
  return readFileSync(portableJoin(packageRoot, ...segments), 'utf8');
}

describe('wiring', () => {
  it('declares the state slot the server rewrites', () => {
    expect(read('src', 'mcp', 'pages', 'settings', 'index.html')).toContain(
      STATE_PLACEHOLDER,
    );
  });

  it('verifies the state slot survived minification at build time', () => {
    expect(read('scripts', 'build-settings-html.mjs')).toContain(
      STATE_PLACEHOLDER,
    );
  });

  it('calls the same routes the server serves', () => {
    const app = read('src', 'mcp', 'pages', 'settings', 'scripts', 'app.js');
    for (const route of [Route.PLAN, Route.SAVE, Route.CLOSE])
      expect(app).toContain(`'${route}'`);
  });

  it('roundtrips the preview revision in the browser save body', () => {
    const app = read('src', 'mcp', 'pages', 'settings', 'scripts', 'app.js');
    expect(app).toContain('revision: previewRevision');
    expect(app).toContain('data.policy.revision');
  });

  it('exposes the MCP server under the key tool references assume', () => {
    const mcpJson = JSON.parse(read('.mcp.json')) as {
      mcpServers: Record<string, unknown>;
    };
    // Skills reference tools as `mcp__plugin_blas_<key>__<tool>`, so
    // renaming this key silently breaks every one of those references.
    expect(Object.keys(mcpJson.mcpServers)).toEqual(['tools']);
  });

  it('registers one settings tool with the declared actions', () => {
    const server = read('src', 'mcp', 'server', 'lifecycle', 'createServer.ts');
    expect((server.match(/server\.registerTool\(/g) ?? []).length).toBe(1);
    expect(server).toContain(
      ".enum(['open', 'status', 'manifest', 'plan', 'sync'])",
    );
  });

  it('exposes every declared tool from the shipped MCP bundle', async () => {
    const workspace = mkdtempSync(portableJoin(tmpdir(), 'blas-wiring-'));
    const client = new Client({ name: 'blas-wiring-test', version: '1.0.0' });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [portableJoin(packageRoot, 'bridge', 'mcp-server.cjs')],
      cwd: workspace,
    });

    try {
      await client.connect(transport);
      const listed = await client.listTools();
      expect(listed.tools.map(({ name }) => name).sort()).toEqual(
        Object.values(ToolName).sort(),
      );
      // A discriminated-union schema would surface as a top-level `anyOf`
      // instead of `type: 'object'`.
      for (const tool of listed.tools)
        expect(tool.inputSchema.type).toBe('object');
    } finally {
      await client.close();
      // SDK close() signals termination before the child releases its Windows cwd.
      await rm(workspace, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 100,
      });
    }
  });

  it('ships no agents or hooks and points skills at the skills directory', () => {
    const manifest = JSON.parse(
      read('.claude-plugin', 'plugin.json'),
    ) as Record<string, unknown>;
    expect(manifest.agents).toBeUndefined();
    expect(manifest.hooks).toBeUndefined();
    expect(manifest.skills).toBe('./skills/');
  });
});
