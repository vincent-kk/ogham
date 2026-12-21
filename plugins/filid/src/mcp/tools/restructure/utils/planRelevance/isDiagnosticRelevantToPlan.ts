import { portableResolve } from '@ogham/cross-platform';

import { DEPENDENCY_DIAGNOSTIC_CODES } from '../../../../../constants/dependencyDiagnosticCodes.js';
import { RESTRUCTURE_ANALYSIS_AXES } from '../../../../../constants/restructure.js';
import { SUBSTITUTIONS_UNDECLARED_CODE } from '../../../../../constants/substitutionDiagnostic.js';
import { isPathWithin } from '../../../../../core/index.js';
import { toProjectRelativePath } from '../../../../../lib/toProjectRelativePath.js';
import type {
  ProjectSnapshot,
  UnknownFile,
} from '../../../../../types/fractal.js';
import type { RestructurePlan } from '../../../../../types/restructure.js';
import type { ToolDiagnostic } from '../../../../../types/toolEnvelope.js';
import { affectsAnalysisAxis } from '../../../utils/affectsAnalysisAxis.js';
import { isAttributedToUnknownFile } from '../../../utils/isAttributedToUnknownFile.js';

import { findReferenceTarget } from './utils/findReferenceTarget.js';
import { isPlanPath } from './utils/isPlanPath.js';

/** Whether a path sits inside the source of any executable move. */
function isInsideMoveSource(
  moves: RestructurePlan['moves'],
  path: string,
): boolean {
  return moves.some((move) => isPathWithin(move.sourcePath, path));
}

/** Whether an unowned reference starts in, or resolves into, a moved unit; unknowable answers count as touching. */
function touchesMovedUnit(
  diagnostic: ToolDiagnostic,
  snapshot: ProjectSnapshot,
  moves: RestructurePlan['moves'],
): boolean {
  if (!diagnostic.path || diagnostic.specifier === undefined) return true;
  const file = portableResolve(snapshot.projectRoot, diagnostic.path);
  if (isInsideMoveSource(moves, file)) return true;
  const target = findReferenceTarget(snapshot, file, diagnostic.specifier);
  return target === undefined || isInsideMoveSource(moves, target);
}

/**
 * Decides whether one snapshot diagnostic can invalidate a restructure plan.
 *
 * The order is: an undeclared path substitution is always related, since no
 * edge records the imports written through it; an `unowned-local-dependency` is judged by whether it touches a
 * moved unit; a diagnostic declaring no restructure axis is unrelated; one
 * attributed to an unrelated unknown file is unrelated; a diagnostic without a
 * path, or at the project root, is a project-wide gap and always related;
 * otherwise it is related only when its path is one the plan touches.
 *
 * @param diagnostic - Diagnostic of the snapshot the plan was built from.
 * @param snapshot - That snapshot; its `normalizedFacts` locate reference targets.
 * @param plan - The plan's requests and the consumers they rewrite.
 * @param unrelatedUnknownFiles - Unknown files that do not relate to the plan.
 * @returns True when the diagnostic makes the plan or its precondition
 * indeterminate.
 */
export function isDiagnosticRelevantToPlan(
  diagnostic: ToolDiagnostic,
  snapshot: ProjectSnapshot,
  plan: Pick<RestructurePlan, 'moves' | 'alreadyPlaced' | 'unresolved'>,
  unrelatedUnknownFiles: readonly UnknownFile[],
): boolean {
  if (diagnostic.code === SUBSTITUTIONS_UNDECLARED_CODE) return true;
  if (diagnostic.code === DEPENDENCY_DIAGNOSTIC_CODES.UNOWNED)
    return touchesMovedUnit(diagnostic, snapshot, plan.moves);
  if (!affectsAnalysisAxis(diagnostic, RESTRUCTURE_ANALYSIS_AXES)) return false;
  if (
    isAttributedToUnknownFile(
      diagnostic,
      unrelatedUnknownFiles,
      snapshot.projectRoot,
    )
  )
    return false;
  if (
    !diagnostic.path ||
    toProjectRelativePath(snapshot.projectRoot, diagnostic.path) === '.'
  )
    return true;
  return isPlanPath(
    plan,
    portableResolve(snapshot.projectRoot, diagnostic.path),
  );
}
