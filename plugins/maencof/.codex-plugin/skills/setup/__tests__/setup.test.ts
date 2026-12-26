import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const skill = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
const reference = readFileSync(
  new URL('../reference.md', import.meta.url),
  'utf8',
);

describe('setup instruction contract', () => {
  it('captures the invocation directory and gates writes on the live connection', () => {
    expect(skill).toContain('vaultRoot');
    expect(skill).toContain('kg_status.vaultPath');
    expect(skill).toContain('setup-vault.cjs');
    expect(skill).toContain('before any knowledge write');
  });
  it('does not recommend a home vault or replace the captured root from env', () => {
    expect(skill + reference).not.toContain('~/.maencof/');
    expect(skill).not.toContain('${MAENCOF_VAULT_PATH:-');
    expect(skill).toContain('non-destructive');
  });
});

describe('companion output style contract', () => {
  const outputStyle = readFileSync(
    new URL('../../../output-styles/companion.md', import.meta.url),
    'utf8',
  );
  const styleOnly = skill.slice(
    skill.indexOf('## Output Style Only'),
    skill.indexOf('## 7-Stage Consultation Flow'),
  );

  it('selects the style under the name the plugin publishes', () => {
    const name = /^name: (.+)$/m.exec(outputStyle)?.[1];
    expect(styleOnly).toContain(`"outputStyle": "maencof:${name}"`);
  });
  it('leaves users free to keep another style', () => {
    expect(outputStyle).not.toContain('force-for-plugin');
  });
  it('defers to the identity tags the hooks inject', () => {
    expect(outputStyle).toContain('<companion-identity-full>');
    expect(outputStyle).toContain('<companion-identity>');
  });
  it('keeps the persona and personal settings out of the style-only run', () => {
    expect(styleOnly).toContain('never write `companion-identity.json`');
    expect(styleOnly).toContain('Never write `settings.local.json`');
  });
});
