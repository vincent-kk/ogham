// filid:contract AC-standing-size
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { portableDirname, portableJoin } from '@ogham/cross-platform';
import { describe, expect, it } from 'vitest';

import { SHIPPED_SKILLS, SKILL_MAX_BYTES } from '../constants/budgets.js';

const skillsRoot = portableJoin(
  portableDirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'skills',
);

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

  it('says in each purpose description which documents it is for and when to use it', () => {
    for (const name of SHIPPED_SKILLS.filter((skill) => skill !== 'setup')) {
      const description = /^description: '(.*)'$/m.exec(skillBody(name))?.[1];
      expect(description, name).toMatch(/^Write or revise /);
      expect(description, name).toContain('Use when');
    }
  });
});
