// filid:contract AC-standing-size
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { portableDirname, portableJoin } from '@ogham/cross-platform';
import { describe, expect, it } from 'vitest';

import {
  RULE_FILE_MAX_CHARS,
  SHIPPED_SKILLS,
  SKILL_MAX_BYTES,
  TOOL_SURFACE_MAX_BYTES,
} from '../constants/budgets.js';
import { LEVELS } from '../constants/levels.js';
import { composePolicy, loadPolicySource } from '../core/index.js';
import { resolveSelection } from '../core/ruleFile/index.js';
import { createServer } from '../mcp/server/lifecycle/createServer.js';

const packageRoot = portableJoin(
  portableDirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);
const skillsRoot = portableJoin(packageRoot, 'skills');

function skillBody(name: string): string {
  return readFileSync(portableJoin(skillsRoot, name, 'SKILL.md'), 'utf8');
}

describe('standing size', () => {
  it('ships exactly the declared skills', () => {
    const shipped = readdirSync(skillsRoot)
      .filter((name) => statSync(portableJoin(skillsRoot, name)).isDirectory())
      .sort();
    expect(shipped).toEqual([...SHIPPED_SKILLS]);
  });

  it('keeps every skill within its budget', () => {
    for (const name of SHIPPED_SKILLS)
      expect(
        Buffer.byteLength(skillBody(name), 'utf8'),
        name,
      ).toBeLessThanOrEqual(SKILL_MAX_BYTES);
  });

  it('keeps the rule file within its budget at every level with every taste', () => {
    const source = loadPolicySource(packageRoot);
    const tastes = source.manifest.lines
      .filter((line) => line.kind === 'taste')
      .map((line) => line.key);
    for (const level of LEVELS) {
      const { config } = resolveSelection(source.manifest, { level, tastes });
      expect(composePolicy(source, config).length, level).toBeLessThan(
        RULE_FILE_MAX_CHARS,
      );
    }
  });

  it('keeps the tool surface within its budget', async () => {
    const server = createServer();
    const client = new Client({ name: 'blas-size-test', version: '1.0.0' });
    const [near, far] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(far), client.connect(near)]);
    const { tools } = await client.listTools();
    await client.close();
    expect(tools.length).toBeGreaterThan(0);
    expect(
      Buffer.byteLength(JSON.stringify(tools), 'utf8'),
    ).toBeLessThanOrEqual(TOOL_SURFACE_MAX_BYTES);
  });

  it('says in each purpose description which documents it is for and when to use it', () => {
    for (const name of SHIPPED_SKILLS.filter((skill) => skill !== 'setup')) {
      const description = /^description: '(.*)'$/m.exec(skillBody(name))?.[1];
      expect(description, name).toMatch(/^Write or revise /);
      expect(description, name).toContain('Use when');
    }
  });
});
