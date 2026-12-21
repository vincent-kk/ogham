import { portableRelative } from '@ogham/cross-platform';

import {
  SUBSTITUTIONS_UNDECLARED_CODE,
  SUBSTITUTIONS_UNDECLARED_NEXT_ACTION,
} from '../../../constants/substitutionDiagnostic.js';
import type {
  ResolutionAlias,
  StructureAdapter,
} from '../../../types/adapters.js';
import type { SnapshotDiagnostic } from '../../../types/fractal.js';

/**
 * Report ecosystem substitution declarations that `resolution.aliases` leaves out.
 * An import written through such a substitution is recorded as an external
 * package, so it has no edge in the dependency graph.
 * @param projectRoot Absolute project root; the diagnostics' path.
 * @param adapters Structure adapters the snapshot selected.
 * @param aliases The configured `resolution.aliases`; any entry silences the report.
 * @returns One judgment-neutral diagnostic per declaring file, or none.
 */
export async function collectSubstitutionDiagnostics(
  projectRoot: string,
  adapters: readonly StructureAdapter[],
  aliases: readonly ResolutionAlias[],
): Promise<SnapshotDiagnostic[]> {
  if (aliases.length > 0) return [];
  const declaring = (
    await Promise.all(
      adapters.map(
        async (adapter) =>
          (await adapter.findSubstitutionDeclarations?.(projectRoot)) ?? [],
      ),
    )
  ).flat();
  return declaring.map((filePath) => ({
    code: SUBSTITUTIONS_UNDECLARED_CODE,
    message: `${portableRelative(projectRoot, filePath)} declares specifier substitutions, but .filid/config.json declares no resolution.aliases, so an import written through them is recorded as an external package and has no edge in the dependency graph.`,
    nextAction: SUBSTITUTIONS_UNDECLARED_NEXT_ACTION,
    path: projectRoot,
    affects: [],
  }));
}
