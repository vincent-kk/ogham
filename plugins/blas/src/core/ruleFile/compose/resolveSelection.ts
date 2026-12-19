import { DEFAULT_LEVEL, LEVELS } from '../../../constants/levels.js';
import type { BlasConfig } from '../../../types/config.js';
import type { RuleManifest } from '../../../types/manifest.js';

/**
 * Turn raw stored choices into a selection the manifest can honour.
 *
 * @param manifest - Manifest that defines the known tastes and their minimum levels.
 * @param raw - Untrusted `level` and `tastes` values, usually read from a config file.
 * @returns The usable selection, tastes in manifest order without duplicates,
 *   and one warning per value that was replaced or dropped. Never throws.
 */
export function resolveSelection(
  manifest: RuleManifest,
  raw: Readonly<Record<string, unknown>>,
): { config: BlasConfig; warnings: string[] } {
  const warnings: string[] = [];
  const level =
    LEVELS.find((candidate) => candidate === raw.level) ?? DEFAULT_LEVEL;
  if (raw.level !== undefined && level !== raw.level)
    warnings.push(
      `unknown level "${String(raw.level)}"; using ${DEFAULT_LEVEL}`,
    );
  if (raw.tastes !== undefined && !Array.isArray(raw.tastes))
    warnings.push('tastes must be an array; none selected');
  const requested: unknown[] = Array.isArray(raw.tastes) ? raw.tastes : [];
  const chosen = new Set<string>();
  for (const entry of requested) {
    const line = manifest.lines.find(
      (l) => l.kind === 'taste' && l.key === entry,
    );
    if (!line) {
      warnings.push(`unknown taste "${String(entry)}" ignored`);
    } else if (
      line.minLevel !== undefined &&
      LEVELS.indexOf(line.minLevel) > LEVELS.indexOf(level)
    ) {
      warnings.push(
        `taste "${line.key}" is not available at level "${level}" (needs "${line.minLevel}" or higher)`,
      );
    } else {
      chosen.add(line.key);
    }
  }
  const tastes = manifest.lines
    .filter((l) => chosen.has(l.key))
    .map((l) => l.key);
  return { config: { level, tastes }, warnings };
}
