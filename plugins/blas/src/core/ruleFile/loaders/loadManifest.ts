import {
  readUtf8FileIfExistsSync,
  resolveContainedPath,
} from '@ogham/cross-platform';
import { z } from 'zod';

import {
  MANIFEST_FILE,
  RULES_DIR,
  TEMPLATES_DIR,
} from '../../../constants/files.js';
import { LEVELS, LEVEL_KEY_PREFIX } from '../../../constants/levels.js';
import { SCOPE_ORDER } from '../../../constants/policy.js';
import type { RuleLine, RuleManifest } from '../../../types/manifest.js';

const lineSchema = z
  .object({
    key: z.string().min(1),
    kind: z.enum(['basic', 'level', 'taste']),
    scope: z.enum(SCOPE_ORDER),
    title: z.string().min(1),
    description: z.string().min(1),
    grounding: z.string().min(1),
    minLevel: z.enum(LEVELS).optional(),
  })
  .strict();

const manifestSchema = z
  .object({ version: z.string().min(1), lines: z.array(lineSchema) })
  .strict();

function findLineDefect(lines: readonly RuleLine[]): string | null {
  const seen = new Set<string>();
  for (const line of lines) {
    if (seen.has(line.key)) return `has duplicate key "${line.key}"`;
    seen.add(line.key);
    if (line.minLevel !== undefined && line.kind !== 'taste')
      return `has minLevel on non-taste line "${line.key}"`;
  }
  return null;
}

function findLevelDefect(lines: readonly RuleLine[]): string | null {
  const wanted = new Set<string>(
    LEVELS.map((level) => LEVEL_KEY_PREFIX + level),
  );
  const levels = lines.filter((line) => line.kind === 'level');
  const stray = levels.find(
    (line) => !wanted.has(line.key) || line.scope !== 'revise',
  );
  if (stray)
    return `has level line "${stray.key}" outside the declared revise levels`;
  const missing = [...wanted].find(
    (key) => !levels.some((line) => line.key === key),
  );
  return missing ? `is missing level line "${missing}"` : null;
}

/**
 * Load and validate the rule manifest shipped with the plugin.
 *
 * @param pluginRoot - Absolute path of the plugin root that holds `templates/`.
 * @returns The parsed manifest, lines in deploy order.
 * @throws Error naming the manifest path when the file is missing or not JSON,
 *   the shape is wrong, a key repeats, a declared level has no line (or a
 *   level line is undeclared), or `minLevel` sits on a non-taste line. A broken
 *   manifest is a build defect, not user state.
 */
export function loadManifest(pluginRoot: string): RuleManifest {
  const path = resolveContainedPath(
    pluginRoot,
    TEMPLATES_DIR,
    RULES_DIR,
    MANIFEST_FILE,
  );
  const raw = readUtf8FileIfExistsSync(path);
  if (raw === null) throw new Error(`rule manifest is missing at ${path}`);
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(`rule manifest is not valid JSON at ${path}`);
  }
  const parsed = manifestSchema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => issue.message).join('; ');
    throw new Error(`rule manifest has an invalid shape at ${path}: ${issues}`);
  }
  const { lines } = parsed.data;
  const defect = findLineDefect(lines) ?? findLevelDefect(lines);
  if (defect) throw new Error(`rule manifest ${defect} at ${path}`);
  return parsed.data;
}
