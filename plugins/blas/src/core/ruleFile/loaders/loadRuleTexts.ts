import {
  readUtf8FileIfExistsSync,
  resolveContainedPath,
} from '@ogham/cross-platform';

import { RULES_DIR, TEMPLATES_DIR } from '../../../constants/files.js';
import { RULE_LINE_MAX_CHARS } from '../../../constants/policy.js';
import type { RuleManifest } from '../../../types/manifest.js';

function findTextDefect(text: string): string | null {
  if (text === '') return 'is empty';
  if (/[\r\n]/.test(text)) return 'must hold exactly one line';
  if (text.length >= RULE_LINE_MAX_CHARS)
    return `must be shorter than ${RULE_LINE_MAX_CHARS} characters`;
  return null;
}

/**
 * Read the one-line text of every rule line in the manifest.
 *
 * @param pluginRoot - Absolute path of the plugin root that holds `templates/`.
 * @param manifest - Manifest whose keys name the files `templates/rules/<key>.md`.
 * @returns Text by manifest key, with trailing whitespace removed.
 * @throws Error naming the file when it is missing, empty, spans more than
 *   one line, or is not shorter than the line length limit.
 */
export function loadRuleTexts(
  pluginRoot: string,
  manifest: RuleManifest,
): ReadonlyMap<string, string> {
  const texts = new Map<string, string>();
  for (const line of manifest.lines) {
    const path = resolveContainedPath(
      pluginRoot,
      TEMPLATES_DIR,
      RULES_DIR,
      `${line.key}.md`,
    );
    const raw = readUtf8FileIfExistsSync(path);
    if (raw === null) throw new Error(`rule text is missing at ${path}`);
    const text = raw.trimEnd();
    const defect = findTextDefect(text);
    if (defect) throw new Error(`rule text ${defect} at ${path}`);
    texts.set(line.key, text);
  }
  return texts;
}
