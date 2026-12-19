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

  it.each([...SHIPPED_SKILLS])(
    'keeps the %s skill within its budget',
    (name) => {
      expect(Buffer.byteLength(skillBody(name), 'utf8')).toBeLessThanOrEqual(
        SKILL_MAX_BYTES,
      );
    },
  );

  it.each(SHIPPED_SKILLS.filter((name) => name !== 'setup'))(
    'says in the %s description which documents it is for and when to use it',
    (name) => {
      const description = /^description: '(.*)'$/m.exec(skillBody(name))?.[1];
      expect(description).toMatch(/^Write or revise /);
      expect(description).toContain('Use when');
    },
  );
});
