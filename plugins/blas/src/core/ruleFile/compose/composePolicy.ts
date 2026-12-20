import { LEVEL_KEY_PREFIX } from '../../../constants/levels.js';
import {
  POLICY_TITLE,
  SCOPE_HEADERS,
  SCOPE_ORDER,
} from '../../../constants/policy.js';
import type { BlasConfig } from '../../../types/config.js';
import type { PolicySource, RuleLine } from '../../../types/manifest.js';

function isSelected(line: RuleLine, config: BlasConfig): boolean {
  if (line.kind === 'basic') return true;
  if (line.kind === 'level')
    return line.key === LEVEL_KEY_PREFIX + config.level;
  return config.tastes.includes(line.key);
}

function textOf(source: PolicySource, key: string): string {
  const text = source.texts.get(key);
  if (text === undefined) throw new Error(`no text for rule line "${key}"`);
  return text;
}

/**
 * Compose the deployed writing-policy text from the chosen rule lines.
 *
 * @param source - Manifest and rule-line texts; every manifest key needs a text.
 * @param config - Selection to compose; basic lines are always included.
 * @returns Markdown: the title, then the scope groups in the order both, write,
 *   revise, each a heading and its bulleted lines. One blank line separates the
 *   title, each heading and each list; the text ends in one line feed.
 * @throws Error when a selected manifest key has no text in `source`.
 */
export function composePolicy(
  source: PolicySource,
  config: BlasConfig,
): string {
  const blocks = SCOPE_ORDER.flatMap((scope) => {
    const lines = source.manifest.lines.filter(
      (line) => line.scope === scope && isSelected(line, config),
    );
    if (lines.length === 0) return [];
    return [
      SCOPE_HEADERS[scope],
      lines.map((line) => `- ${textOf(source, line.key)}`).join('\n'),
    ];
  });
  return [POLICY_TITLE, ...blocks].join('\n\n') + '\n';
}
